// js/sprites.js — 《山海經》45 隻異獸程序化復古像素繪圖引擎（SpriteEngine）
// 雙階段渲染管線：階段一 32x32 / 36x36 幾何著色緩衝區 → 階段二 自動 1px #141418 深炭黑描邊（支援鎏金異色 Shiny 濾鏡）

import { SHANHAI_SPIRITS, SHANHAI_BY_ID, getSpiritByGymStage } from './shanhai_data.js?v=27';

const OUTLINE_COLOR = '#141418';
const SILHOUETTE_COLOR = '#1E293B';
// 通關死亡模式解鎖的「鎏金異色（Shiny）」限定四色盤：[赤金, 玄墨, 硃砂, 月白]
const SHINY_PALETTE = ['#F59E0B', '#18181B', '#DC2626', '#F8FAFC'];
let globalShinyMode = false;

// 快取已生成的雙幀點陣（key: `${spiritId}_${frame}_${shiny ? 1 : 0}`）
const frameCache = new Map();
// 追蹤每個 canvas 的 500ms 待機計時器
const idleTimers = new WeakMap();

// ==================== 像素繪圖基元（幾何著色緩衝區） ====================
function createGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

function setPx(grid, x, y, color) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  if (ry < 0 || ry >= grid.length || rx < 0 || rx >= grid[0].length) return;
  grid[ry][rx] = color;
}

function fillRect(grid, x, y, w, h, color) {
  const sx = Math.round(x);
  const sy = Math.round(y);
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      setPx(grid, sx + dx, sy + dy, color);
    }
  }
}

function drawEllipse(grid, cx, cy, rx, ry, color) {
  const minX = Math.floor(cx - rx);
  const maxX = Math.ceil(cx + rx);
  const minY = Math.floor(cy - ry);
  const maxY = Math.ceil(cy + ry);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny <= 1.0) {
        setPx(grid, x, y, color);
      }
    }
  }
}

function drawPixelLine(grid, x0, y0, x1, y1, color, thickness = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const py = Math.round(y0 + (y1 - y0) * t);
    if (thickness <= 1) {
      setPx(grid, px, py, color);
    } else {
      fillRect(grid, px - Math.floor(thickness / 2), py - Math.floor(thickness / 2), thickness, thickness, color);
    }
  }
}

function drawWing(grid, x, y, w, h, mainColor, hiColor, flap = 0, striped = false, stripeColor = '#18181B') {
  const topY = y - h + flap;
  for (let dy = 0; dy < h; dy++) {
    const prog = dy / Math.max(1, h - 1);
    const rowW = Math.max(2, Math.round(w * (1 - prog * 0.45)));
    const startX = x + Math.round((1 - prog) * 2);
    for (let dx = 0; dx < rowW; dx++) {
      let col = dy <= 1 ? hiColor : mainColor;
      if (striped && (dx + dy) % 3 === 0) col = stripeColor;
      setPx(grid, startX + dx, topY + dy, col);
    }
  }
}

function drawTail(grid, x, y, count, mainColor, tipColor, frame, style = 'normal') {
  const wag = frame === 1 ? -1 : 1;
  if (style === 'giantArc') {
    // 騶吾：超長大圓弧尾
    for (let a = 0; a <= 18; a++) {
      const ang = -0.3 + (a / 18) * 3.5;
      const tx = x + Math.cos(ang) * 7;
      const ty = y - 5 + Math.sin(ang) * 7 + (a > 10 ? wag : 0);
      fillRect(grid, tx, ty, 2, 2, a % 3 === 0 ? tipColor : mainColor);
    }
    return;
  }

  if (style === 'fluffyUp') {
    drawPixelLine(grid, x, y, x + 5, y - 5 + wag, mainColor, 2);
    drawEllipse(grid, x + 6, y - 6 + wag, 3, 2.5, mainColor);
    setPx(grid, x + 7, y - 7 + wag, tipColor);
    return;
  }

  const fanSpread = count >= 8 ? 1.9 : count >= 5 ? 1.5 : 1.1;
  for (let i = 0; i < count; i++) {
    const ratio = count === 1 ? 0 : (i / (count - 1)) - 0.5;
    const angle = -0.55 + ratio * fanSpread;
    const len = count >= 8 ? 10 : count >= 5 ? 9 : 7;
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len + (i % 2 === 0 ? wag : -wag);
    const col = style === 'radialStriped' && i % 2 === 1 ? tipColor : mainColor;
    drawPixelLine(grid, x, y, ex, ey, col, count >= 8 ? 1 : 2);
    fillRect(grid, ex - 1, ey - 1, 2, 2, tipColor);
  }
}

function drawMultiHead(grid, cx, cy, count, mainColor, faceColor, eyeColor, humanFace, frame) {
  const bob = frame === 1 ? -1 : 0;
  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0 : (i / (count - 1)) - 0.5;
    const hx = cx + Math.round(frac * (count >= 8 ? 16 : 10));
    const hy = cy - 4 - Math.round(Math.cos(frac * 2.5) * 4) + (i % 2 === 0 ? bob : 0);
    drawPixelLine(grid, cx, cy + 2, hx, hy + 2, mainColor, 2);
    drawEllipse(grid, hx, hy, 2.2, 2.2, humanFace ? faceColor : mainColor);
    setPx(grid, hx - 1, hy, eyeColor);
  }
}

// ==================== 六大體型原型生成器（側面 3/4 朝左對戰視角） ====================
function drawQuadruped(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const f = spirit.features || {};
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.52);
  const cy = Math.floor(S * 0.58) + (f.crouch ? 2 : 0) + (frame === 1 ? -1 : 0);
  const breath = frame === 1 ? -1 : 0;

  // 背景竹影（孟極）
  if (f.bamboo) {
    drawPixelLine(grid, 4, S - 4, 4, 5, c2, 2);
    drawPixelLine(grid, 9, S - 5, 9, 8, c3, 1);
    setPx(grid, 6, 9, c3);
    setPx(grid, 2, 12, c2);
  }

  // 腳下水波／白雲／浪濤／稻穗
  if (f.cloudFeet) {
    drawEllipse(grid, cx - 5, cy + 9, 4, 2, c2);
    drawEllipse(grid, cx + 4, cy + 9, 4, 2, c2);
  }
  if (f.waterRipple) {
    drawPixelLine(grid, cx - 9, cy + 9, cx + 9, cy + 9, c1, 1);
    drawPixelLine(grid, cx - 6, cy + 11, cx + 7, cy + 11, c2, 1);
  }
  if (f.waveBase) {
    drawEllipse(grid, cx, cy + 9, 10, 3, c2);
    for (let wx = cx - 8; wx <= cx + 8; wx += 4) {
      setPx(grid, wx + frame, cy + 7, c3);
    }
  }
  if (f.rice) {
    drawPixelLine(grid, cx - 10, cy + 9, cx - 12, cy + 4, c2, 1);
    fillRect(grid, cx - 13, cy + 3, 2, 3, c2);
  }

  // 尾巴（畫在身體後方）
  if (f.snakeTail) {
    drawPixelLine(grid, cx + 6, cy + 1, cx + 11, cy - 3 + breath, c3, 2);
    setPx(grid, cx + 12, cy - 4 + breath, c2);
  } else if (f.tails) {
    const tCol = f.tailColor !== undefined ? spirit.palette[f.tailColor] : (f.tailStyle === 'silverFan' ? c2 : c0);
    const tipCol = f.tailTipColor !== undefined ? spirit.palette[f.tailTipColor] : (f.tailStyle === 'radialStriped' ? c1 : c2);
    drawTail(grid, cx + 6, cy - 1, f.tails, tCol, tipCol, frame, f.tailStyle || 'normal');
  }

  // 翅膀（天馬、英招、窮奇）
  if (f.wings) {
    const wCol = f.wingColor !== undefined ? spirit.palette[f.wingColor] : c1;
    drawWing(grid, cx - 1, cy - 3, 9, 7, wCol, c3, frame === 1 ? -2 : 0, Boolean(f.tigerWings), c2);
    drawWing(grid, cx + 2, cy - 4, 8, 6, wCol, c3, frame === 1 ? -1 : 1, Boolean(f.tigerWings), c2);
  }

  // 四肢（單腳夔 vs 騰空 vs 一般四足）
  if (f.singleLeg) {
    fillRect(grid, cx - 1, cy + 3, 4, 6, c0);
    fillRect(grid, cx - 2, cy + 7, 5, 2, c2);
  } else {
    const legH = f.bodyShape === 'deer' || f.bodyShape === 'horse' ? 7 : 5;
    const frontLift = f.rearing ? -3 : 0;
    fillRect(grid, cx - 6, cy + 3 + frontLift, 2, legH, c0);
    fillRect(grid, cx - 3, cy + 4 + (frame === 1 ? -1 : 0), 2, legH - 1, c1);
    fillRect(grid, cx + 3, cy + 3, 2, legH, c0);
    fillRect(grid, cx + 5, cy + 4, 2, legH - 1, c1);
  }

  // 身體輪廓
  const rx = f.bodyShape === 'turtle' ? 8 : f.bodyShape === 'boar' || f.bodyShape === 'ox' ? 8.5 : 7.5;
  const ry = f.bodyShape === 'turtle' ? 6 : f.bodyShape === 'boar' || f.bodyShape === 'ox' ? 6 : 4.8;
  drawEllipse(grid, cx, cy, rx, ry, c0);
  // 胸腹高光
  drawEllipse(grid, cx - 2, cy + 2, rx * 0.55, ry * 0.45, c3);

  // 虎紋／斑紋
  if (f.stripes) {
    for (let sx = cx - 4; sx <= cx + 4; sx += 3) {
      drawPixelLine(grid, sx, cy - 4, sx + 1, cy + 1, c1, 1);
    }
  }

  // 龜甲（旋龜）
  if (f.bodyShape === 'turtle') {
    drawEllipse(grid, cx + 1, cy - 1, 7.5, 5.2, c0);
    fillRect(grid, cx - 2, cy - 3, 5, 3, c1);
    setPx(grid, cx + 1, cy - 2, c2);
  }

  // 窮奇背刺
  if (f.backSpikes) {
    for (let sx = cx - 4; sx <= cx + 5; sx += 3) {
      drawPixelLine(grid, sx, cy - 4, sx + 1, cy - 7 + breath, c1, 1);
      setPx(grid, sx + 1, cy - 7 + breath, c2);
    }
  }

  // 乘黃背角
  if (f.backHorns) {
    drawPixelLine(grid, cx - 1, cy - 4, cx - 2, cy - 9, c1, 1);
    drawPixelLine(grid, cx + 2, cy - 4, cx + 3, cy - 9, c1, 1);
    setPx(grid, cx - 2, cy - 9, c2);
    setPx(grid, cx + 3, cy - 9, c2);
  }

  // 朏朏白鬣毛
  if (f.whiteMane) {
    drawEllipse(grid, cx - 5, cy - 2, 4, 4, c1);
  }

  // 狍鴞腋下雙赤眼
  if (f.armpitEyes) {
    fillRect(grid, cx - 5, cy + 1, 2, 2, c2);
    fillRect(grid, cx + 2, cy + 1, 2, 2, c2);
    setPx(grid, cx - 5, cy + 1, c3);
    setPx(grid, cx + 2, cy + 1, c3);
  }

  // 頭部（單頭 vs 8/9 多頭）
  const hx = cx - 8;
  const hy = cy - (f.bodyShape === 'horse' || f.bodyShape === 'deer' ? 6 : 4);
  if (f.heads && f.heads > 1) {
    drawMultiHead(grid, cx - 2, cy - 5, f.heads, c0, c3, c2, Boolean(f.humanFace), frame);
  } else {
    // 頸部
    drawPixelLine(grid, cx - 5, cy - 2, hx + 2, hy + 2, c0, 3);
    if (f.mane) {
      drawPixelLine(grid, hx + 3, hy - 3, cx - 2, cy - 4 + breath, c2, 2);
      drawPixelLine(grid, hx + 4, hy - 1, cx - 1, cy - 2 + breath, c2, 1);
    }
    drawEllipse(grid, hx, hy, 4.2, 3.8, f.humanFace ? c3 : c0);

    // 耳朵（狐耳／垂耳／一般獸耳）
    if (f.foxEars) {
      drawPixelLine(grid, hx - 2, hy - 3, hx - 3, hy - 6, c0, 2);
      drawPixelLine(grid, hx + 1, hy - 3, hx + 2, hy - 6, c0, 2);
      setPx(grid, hx - 2, hy - 5, c1);
    } else if (f.floppyEars) {
      fillRect(grid, hx + 1, hy - 1, 3, 4, c3);
    } else if (!f.humanFace) {
      fillRect(grid, hx + 1, hy - 5, 2, 2, c0);
    }

    // 額頭斑（孟極）
    if (f.foreheadSpot) fillRect(grid, hx - 2, hy - 3, 2, 2, c1);

    // 頭角（獨角／4 角／彎羊角）
    if (f.horns === 1) {
      const hc = spirit.palette[f.hornColor ?? 3];
      drawPixelLine(grid, hx - 2, hy - 3, hx - 5, hy - 7, hc, 1);
    } else if (f.horns === 4) {
      const hc = spirit.palette[f.hornColor ?? 1];
      drawPixelLine(grid, hx - 2, hy - 3, hx - 5, hy - 8, hc, 1);
      drawPixelLine(grid, hx - 1, hy - 3, hx - 2, hy - 9, hc, 1);
      drawPixelLine(grid, hx + 1, hy - 3, hx + 2, hy - 9, hc, 1);
      drawPixelLine(grid, hx + 2, hy - 3, hx + 5, hy - 8, hc, 1);
    } else if (f.curvedHorns) {
      drawPixelLine(grid, hx - 2, hy - 3, hx - 5, hy - 6, c3, 1);
      drawPixelLine(grid, hx + 2, hy - 3, hx + 5, hy - 6, c3, 1);
    }

    // 眼睛（獨眼讙 vs 一般雙眼）
    if (f.cyclopsEye) {
      fillRect(grid, hx - 2, hy - 1, 3, 3, c1);
      setPx(grid, hx - 1, hy, c3);
    } else {
      const ec = f.eyeColor !== undefined ? spirit.palette[f.eyeColor] : (f.humanFace ? c1 : c2);
      fillRect(grid, hx - 2, hy - 1, 2, 2, ec);
      setPx(grid, hx - 2, hy - 1, c3);
    }

    // 嘴部特徵（獠牙／鷹喙／雷電聲波）
    if (f.tusks) {
      drawPixelLine(grid, hx - 4, hy + 1, hx - 6, hy - 1, c1, 1);
    }
    if (f.eagleBeak) {
      fillRect(grid, hx - 6, hy, 3, 2, c2);
      setPx(grid, hx - 6, hy + 2, c2);
    }
    if (f.thunderRoar) {
      const rOff = frame === 1 ? -1 : 0;
      drawPixelLine(grid, hx - 5, hy + 1, hx - 10 + rOff, hy - 2, c1, 1);
      drawPixelLine(grid, hx - 5, hy + 1, hx - 10 + rOff, hy + 4, c1, 1);
    }
  }
}

function drawBird(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const f = spirit.features || {};
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.5);
  const cy = Math.floor(S * 0.55) + (frame === 1 ? -1 : 0);
  const flap = frame === 1 ? -2 : 1;

  // 比翼鳥：一青一紅雙鳥並肩貼合
  if (f.biyiPair) {
    // 後方紅鳥
    drawWing(grid, cx + 2, cy - 4, 10, 8, c1, c2, flap);
    drawEllipse(grid, cx + 2, cy + 1, 6, 5, c1);
    drawEllipse(grid, cx - 3, cy - 4, 3.5, 3.5, c1);
    setPx(grid, cx - 4, cy - 5, c2);
    fillRect(grid, cx - 8, cy - 4, 3, 2, c2);
    // 前方青鳥
    drawWing(grid, cx - 2, cy - 2, 10, 8, c0, c3, -flap);
    drawEllipse(grid, cx - 2, cy + 3, 6, 5, c0);
    drawEllipse(grid, cx - 7, cy - 2, 3.5, 3.5, c0);
    setPx(grid, cx - 8, cy - 3, c2);
    fillRect(grid, cx - 12, cy - 2, 3, 2, c2);
    drawPixelLine(grid, cx + 5, cy + 3, cx + 13, cy + 6 + flap, c0, 2);
    drawPixelLine(grid, cx + 6, cy + 1, cx + 14, cy + 2 - flap, c1, 2);
    return;
  }

  // 扇形五彩長尾（鳳凰、鸞鳥）或飄逸長尾（青鳥）或分叉尾（灌灌）
  if (f.tailStyle === 'peacockFan') {
    for (let i = 0; i < 5; i++) {
      const ang = -0.7 + i * 0.35;
      const col = [c0, c1, c2, c1, c0][i];
      drawPixelLine(grid, cx + 4, cy + 1, cx + 4 + Math.cos(ang) * 11, cy + 1 + Math.sin(ang) * 10 + (i % 2 ? flap : 0), col, 2);
      setPx(grid, cx + 4 + Math.cos(ang) * 11, cy + 1 + Math.sin(ang) * 10, c3);
    }
  } else if (f.forkedTail) {
    drawPixelLine(grid, cx + 5, cy + 2, cx + 12, cy - 1 + flap, c0, 2);
    drawPixelLine(grid, cx + 5, cy + 3, cx + 12, cy + 7 - flap, c0, 2);
  } else if (f.longTail) {
    drawPixelLine(grid, cx + 5, cy + 1, cx + 14, cy + 3 + flap, c1, 2);
    drawPixelLine(grid, cx + 5, cy + 3, cx + 13, cy + 8 - flap, c0, 2);
    setPx(grid, cx + 14, cy + 8 - flap, c3);
  } else {
    drawPixelLine(grid, cx + 5, cy + 1, cx + 13, cy + 4 + flap, c1, 2);
    drawPixelLine(grid, cx + 5, cy + 2, cx + 12, cy + 7, c0, 2);
  }

  // 腳爪（畢方單腳／青鳥抓卷軸／精衛紅爪）
  const clawCol = f.redClaws ? c2 : c1;
  if (f.singleLeg) {
    drawPixelLine(grid, cx, cy + 4, cx, cy + 12, clawCol, 2);
    drawPixelLine(grid, cx - 2, cy + 12, cx + 2, cy + 12, clawCol, 1);
  } else {
    drawPixelLine(grid, cx - 2, cy + 4, cx - 3, cy + 9, clawCol, 1);
    drawPixelLine(grid, cx + 2, cy + 4, cx + 2, cy + 9, clawCol, 1);
  }
  if (f.scrollInClaw) {
    fillRect(grid, cx - 6, cy + 7, 6, 3, c2);
    setPx(grid, cx - 6, cy + 8, c3);
    setPx(grid, cx - 1, cy + 8, c3);
  }

  // 鳥身與雙翼
  drawWing(grid, cx + 1, cy - 3, 9, 7, c1, c3, flap);
  drawEllipse(grid, cx, cy, f.crane ? 5.5 : 6.5, f.crane ? 5.5 : 5, c0);
  drawEllipse(grid, cx - 1, cy + 2, 4, 2.5, c3);
  drawWing(grid, cx - 1, cy - 1, 8, 6, c0, c1, -flap);

  if (f.speckled) {
    setPx(grid, cx - 2, cy - 1, c1);
    setPx(grid, cx + 1, cy, c1);
    setPx(grid, cx + 3, cy - 2, c1);
  }
  if (f.redSpots) {
    fillRect(grid, cx - 1, cy - 2, 2, 2, c1);
    fillRect(grid, cx + 2, cy + 1, 2, 2, c1);
  }

  // 頭與冠羽
  const hx = cx - 6;
  const hy = cy - (f.crane ? 8 : 5);
  drawPixelLine(grid, cx - 3, cy - 2, hx + 1, hy + 2, c0, 2);
  drawEllipse(grid, hx, hy, 3.8, 3.5, c0);
  if (f.crest) {
    for (let k = 0; k < f.crest; k++) {
      drawPixelLine(grid, hx + k, hy - 3, hx + k * 2 + 1, hy - 7, c1, 1);
      setPx(grid, hx + k * 2 + 1, hy - 7, c3);
    }
  }
  fillRect(grid, hx - 2, hy - 1, 2, 2, c3);
  setPx(grid, hx - 2, hy - 1, OUTLINE_COLOR);

  // 鳥喙（銜石精衛／銜火畢方）
  const beakCol = f.stoneInBeak || f.fireInBeak ? c2 : c1;
  drawPixelLine(grid, hx - 3, hy, hx - 7, hy + 1, f.stoneInBeak ? c1 : beakCol, 2);
  if (f.stoneInBeak) {
    fillRect(grid, hx - 9, hy + 1, 3, 2, c3);
  }
  if (f.fireInBeak) {
    fillRect(grid, hx - 9, hy - 1 + (frame === 1 ? -1 : 0), 3, 3, c1);
    setPx(grid, hx - 8, hy - 1 + (frame === 1 ? -1 : 0), c3);
  }
  if (f.musicNote) {
    const ny = hy - 4 + (frame === 1 ? -1 : 0);
    setPx(grid, hx - 7, ny, c2);
    setPx(grid, hx - 6, ny, c2);
    drawPixelLine(grid, hx - 7, ny, hx - 7, ny + 3, c2, 1);
    fillRect(grid, hx - 9, ny + 2, 2, 2, c2);
  }
}

function drawSerpent(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const f = spirit.features || {};
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.5);
  const cy = Math.floor(S * 0.52);
  const wave = frame === 1 ? -1 : 1;

  // 燭陰：盤踞成太陽金日輪形＋純白神光
  if (f.sunWheel) {
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const rx = cx + Math.cos(ang) * 11;
      const ry = cy + Math.sin(ang) * 11;
      fillRect(grid, rx - 1, ry - 1, 3, 3, a % 3 === 0 ? c1 : c0);
    }
    // 太陽芒刺
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + (frame === 1 ? 0.2 : 0);
      drawPixelLine(grid, cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12, cx + Math.cos(ang) * 15, cy + Math.sin(ang) * 15, c1, 1);
    }
    // 中央人面巨首＋射出純白神光
    drawEllipse(grid, cx - 2, cy, 5.5, 5, c0);
    drawEllipse(grid, cx - 3, cy, 4, 3.5, c1);
    fillRect(grid, cx - 5, cy - 1, 3, 2, c2);
    drawPixelLine(grid, cx - 7, cy, 2, cy - 3 + wave, c2, 2);
    drawPixelLine(grid, cx - 7, cy, 2, cy + 2 + wave, c2, 1);
    return;
  }

  // 焦土裂紋（肥遺）
  if (f.crackedEarth) {
    drawPixelLine(grid, 4, S - 4, S - 5, S - 4, c3, 2);
    drawPixelLine(grid, 9, S - 4, 12, S - 7, c2, 1);
    drawPixelLine(grid, 22, S - 4, 19, S - 7, c2, 1);
  }

  // S 型盤旋蛇／龍身
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const sx = cx - 6 + t * 17;
    const sy = cy + 6 - t * 6 + Math.sin(t * Math.PI * 2.4 + wave * 0.4) * 5;
    fillRect(grid, sx - 2, sy - 2, 4, 4, i % 4 === 0 ? c1 : c0);
  }

  // 翅膀（應龍鎏金雙翼／化蛇暗紫雙翼／肥遺四翼）
  if (f.wings) {
    const wCol = f.wingColor !== undefined ? spirit.palette[f.wingColor] : c1;
    drawWing(grid, cx - 1, cy - 3, 10, 7, wCol, c2, wave * -1);
    drawWing(grid, cx + 4, cy - 2, 9, 6, wCol, c2, wave);
    if (f.wings >= 4) {
      drawWing(grid, cx - 4, cy + 1, 7, 5, wCol, c2, wave);
      drawWing(grid, cx + 6, cy + 2, 7, 5, wCol, c2, -wave);
    }
  }

  // 應龍雨滴與閃電
  if (f.rainLightning) {
    drawPixelLine(grid, 5, 5, 8, 9, c2, 1);
    drawPixelLine(grid, 8, 9, 6, 12, c2, 1);
    setPx(grid, S - 6, 6 + frame, c2);
    setPx(grid, S - 9, 10 + frame, c2);
  }

  // 相柳紫霧
  if (f.poisonMist) {
    for (let m = 0; m < 5; m++) {
      drawEllipse(grid, 5 + m * 6, S - 5 + (m % 2 === frame ? -1 : 0), 2.5, 1.5, c1);
    }
  }

  // 頭部（9 頭相柳／2 頭肥遺／單頭應龍與化蛇）
  if (f.heads && f.heads > 1) {
    drawMultiHead(grid, cx - 3, cy - 2, f.heads, c0, c2, c3, Boolean(f.humanFace), frame);
  } else {
    const hx = cx - 8;
    const hy = cy - 4 + wave;
    drawEllipse(grid, hx, hy, 4.8, 4, f.humanFace ? c2 : c0);
    if (f.dragon) {
      drawPixelLine(grid, hx + 1, hy - 4, hx + 4, hy - 8, c1, 1);
      drawPixelLine(grid, hx - 2, hy - 4, hx - 4, hy - 7, c1, 1);
      drawPixelLine(grid, hx - 4, hy + 2, hx - 8, hy + 4, c2, 1);
    }
    fillRect(grid, hx - 2, hy - 1, 2, 2, c2);
    if (f.waterJet) {
      drawPixelLine(grid, hx - 5, hy + 1, 2, hy + 3 + wave, c3, 2);
    }
  }
}

function drawFish(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const f = spirit.features || {};
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.48);
  const cy = Math.floor(S * 0.54) + (frame === 1 ? -1 : 0);
  const wag = frame === 1 ? -1 : 1;

  // 何羅魚：1 頭 10 條觸手狀銀白魚身
  if (f.tenBodies) {
    for (let i = 0; i < 10; i++) {
      const ang = -0.9 + (i / 9) * 1.8;
      const ex = cx + 1 + Math.cos(ang) * 13;
      const ey = cy + Math.sin(ang) * 10 + (i % 2 === 0 ? wag : -wag);
      drawPixelLine(grid, cx - 2, cy, ex, ey, i % 3 === 0 ? c2 : c1, 1);
      setPx(grid, ex, ey, c3);
    }
    drawEllipse(grid, cx - 5, cy, 5.5, 5, c0);
    fillRect(grid, cx - 8, cy - 2, 2, 2, c3);
    setPx(grid, cx - 8, cy - 2, OUTLINE_COLOR);
    return;
  }

  // 贏魚翅膀
  if (f.wings) {
    drawWing(grid, cx - 1, cy - 4, 10, 8, c1, c2, wag * -1);
  }

  // 魚尾
  drawPixelLine(grid, cx + 6, cy, cx + 12, cy - 5 + wag, c0, 2);
  drawPixelLine(grid, cx + 6, cy, cx + 12, cy + 5 + wag, c0, 2);
  drawPixelLine(grid, cx + 9, cy - 2 + wag, cx + 9, cy + 2 + wag, c1, 2);

  // 魚身
  drawEllipse(grid, cx, cy, 8, 6, c0);
  drawEllipse(grid, cx - 1, cy + 2, 5.5, 3, c1);

  // 寬袖雙鰭（赤鱬）
  if (f.sleeveFins) {
    drawWing(grid, cx - 2, cy + 4, 6, 5, c2, c1, wag);
  }

  // 人面或魚眼
  if (f.humanFace) {
    drawEllipse(grid, cx - 6, cy - 1, 4, 4, c2);
    setPx(grid, cx - 8, cy - 2, OUTLINE_COLOR);
    setPx(grid, cx - 5, cy - 2, OUTLINE_COLOR);
    setPx(grid, cx - 7, cy + 1, c0);
  } else {
    fillRect(grid, cx - 5, cy - 2, 2, 2, c1);
    setPx(grid, cx - 5, cy - 2, c3);
  }

  // 水泡／水花
  if (f.bubbles) {
    fillRect(grid, cx - 12, cy - 3 + wag, 2, 2, c3);
    setPx(grid, cx - 11, cy - 7 + wag, c3);
  }
  if (f.splash) {
    setPx(grid, cx + 11, cy + 7, c2);
    setPx(grid, cx + 8, cy + 8, c2);
  }
}

function drawGiant(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const f = spirit.features || {};
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.5);
  const cy = Math.floor(S * 0.54) + (f.crouch ? 2 : 0) + (frame === 1 ? -1 : 0);
  const act = frame === 1 ? -1 : 1;

  // 刑天：無頭古銅戰神巨人（雙乳為眼、肚臍為口、左盾右斧）
  if (f.variant === 'headless') {
    // 雙腿
    fillRect(grid, cx - 6, cy + 6, 4, 7, c0);
    fillRect(grid, cx + 2, cy + 6, 4, 7, c0);
    // 強壯無頭軀幹
    drawEllipse(grid, cx, cy, 8, 8, c0);
    // 胸膛雙乳為眼＋肚臍巨口
    fillRect(grid, cx - 5, cy - 3, 3, 2, c3);
    fillRect(grid, cx + 2, cy - 3, 3, 2, c3);
    setPx(grid, cx - 4, cy - 3, c2);
    setPx(grid, cx + 3, cy - 3, c2);
    fillRect(grid, cx - 3, cy + 2, 6, 3, c2);
    // 左手玄鐵盾
    fillRect(grid, cx - 13, cy - 4 + act, 6, 10, c1);
    fillRect(grid, cx - 11, cy - 1 + act, 2, 4, c3);
    // 右手戰斧
    drawPixelLine(grid, cx + 8, cy + 4, cx + 12, cy - 8 - act, c1, 2);
    fillRect(grid, cx + 9, cy - 10 - act, 5, 5, c1);
    fillRect(grid, cx + 12, cy - 10 - act, 2, 5, c3);
    return;
  }

  // 耳鼠：超大粉紅圓耳如翅膀＋螺旋大尾
  if (f.variant === 'mouse') {
    drawEllipse(grid, cx - 9, cy - 5 + act, 5, 4, c1);
    drawEllipse(grid, cx + 9, cy - 5 - act, 5, 4, c1);
    drawEllipse(grid, cx, cy + 2, 6, 6, c0);
    drawEllipse(grid, cx, cy + 3, 3.5, 3.5, c2);
    drawEllipse(grid, cx - 1, cy - 4, 4.5, 4, c0);
    fillRect(grid, cx - 3, cy - 5, 2, 2, c3);
    setPx(grid, cx - 3, cy - 5, OUTLINE_COLOR);
    // 螺旋尾
    drawTail(grid, cx + 5, cy + 4, 1, c3, c1, frame, 'giantArc');
    return;
  }

  // 朱厭（白頭黑猿紅足）／狌狌（白耳棕猴）
  const bodyCol = f.variant === 'ape' ? c2 : c0;
  const headCol = f.whiteHead ? c0 : c0;
  const footCol = f.redFeet ? c1 : c0;

  // 腿腳
  fillRect(grid, cx - 5, cy + 5, 4, 6, bodyCol);
  fillRect(grid, cx + 2, cy + 5, 4, 6, bodyCol);
  fillRect(grid, cx - 6, cy + 9, 5, 3, footCol);
  fillRect(grid, cx + 2, cy + 9, 5, 3, footCol);

  // 軀幹與強壯雙臂
  drawEllipse(grid, cx, cy, f.variant === 'ape' ? 8 : 6, f.variant === 'ape' ? 7 : 5.5, bodyCol);
  drawPixelLine(grid, cx - 6, cy - 1, cx - 10, cy + 3 + act, bodyCol, 3);
  drawPixelLine(grid, cx + 6, cy - 1, cx + 10, cy + 3 - act, bodyCol, 3);

  // 頭部
  drawEllipse(grid, cx - 2, cy - 7, 5, 4.5, headCol);
  if (f.whiteEars) {
    fillRect(grid, cx - 7, cy - 9, 2, 3, c1);
    fillRect(grid, cx + 3, cy - 9, 2, 3, c1);
  }
  fillRect(grid, cx - 5, cy - 8, 2, 2, f.variant === 'ape' ? c1 : c2);
  fillRect(grid, cx - 1, cy - 8, 2, 2, f.variant === 'ape' ? c1 : c2);

  // 火星（朱厭）
  if (f.fireSparks) {
    setPx(grid, cx - 11, cy - 2 + act, c3);
    setPx(grid, cx + 11, cy - 4 - act, c1);
    setPx(grid, cx - 8, cy - 12, c3);
  }
}

function drawOrb(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const S = spirit.gridSize;
  const cx = Math.floor(S * 0.5);
  const cy = Math.floor(S * 0.54) + (frame === 1 ? -1 : 0);
  const flap = frame === 1 ? -2 : 1;

  // 帝江：四片丹紅翼＋圓滾金黃無面球體＋六短足
  drawWing(grid, cx - 14, cy - 2, 8, 6, c1, c2, flap);
  drawWing(grid, cx - 13, cy + 4, 7, 5, c1, c2, -flap);
  drawWing(grid, cx + 6, cy - 2, 8, 6, c1, c2, flap);
  drawWing(grid, cx + 6, cy + 4, 7, 5, c1, c2, -flap);

  // 六隻短足
  for (let lx = cx - 7; lx <= cx + 7; lx += 3) {
    fillRect(grid, lx, cy + 8, 2, 4, c3);
  }

  // 圓滾金黃布袋球體（無眼耳口鼻）
  drawEllipse(grid, cx, cy, 9.5, 9, c0);
  drawEllipse(grid, cx - 3, cy - 3, 4.5, 3.5, c2);
  drawPixelLine(grid, cx - 4, cy - 8, cx + 4, cy - 8, c3, 1);
}

// ==================== 階段二：自動 1px 深炭黑外輪廓描邊著色器 ====================
function applyAutoOutline(grid) {
  const h = grid.length;
  const w = grid[0].length;
  const out = grid.map((row) => [...row]);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (grid[y][x] !== null) continue;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (ny >= 0 && ny < h && nx >= 0 && nx < w && grid[ny][nx] !== null) {
          out[y][x] = OUTLINE_COLOR;
          break;
        }
      }
    }
  }
  return out;
}

// 道館王牌（Slot 3）周圍 4–6 顆動態閃爍像素能量粒子
function overlayBossParticles(grid, spirit, frame) {
  if (!spirit.isBoss) return;
  const [, c1, c2, c3] = spirit.palette;
  const S = grid.length;
  const coords =
    frame === 0
      ? [
          [3, 5, c2],
          [S - 4, 6, c3],
          [4, S - 7, c1],
          [S - 5, S - 6, c2],
          [Math.floor(S / 2), 2, c3]
        ]
      : [
          [5, 3, c3],
          [S - 6, 4, c2],
          [3, S - 9, c2],
          [S - 4, S - 8, c3],
          [Math.floor(S / 2) + 4, 3, c1],
          [Math.floor(S / 2) - 5, 3, c2]
        ];

  for (const [px, py, col] of coords) {
    if (grid[py]?.[px] === null) {
      setPx(grid, px, py, col);
    }
  }
}

// ==================== 第 14 隱藏道館：#40–#45 專屬 36×36 程序化像素繪製 ====================
function drawAbyssSpirit(grid, spirit, frame) {
  const [c0, c1, c2, c3] = spirit.palette;
  const bob = frame === 1 ? -1 : 0;
  const flap = frame === 1 ? -2 : 1;

  if (spirit.id === 40) {
    // #40 駁：雪白駿馬、鋸齒尖牙、墨黑虎爪、甩動黑尾、鼓聲青藍波紋
    drawEllipse(grid, 19, 20 + bob, 8, 5, c0);
    drawEllipse(grid, 19, 22 + bob, 6, 2, c3);
    // 駿馬頸與頭（朝左 3/4）
    fillRect(grid, 9, 11 + bob, 5, 8, c0);
    drawEllipse(grid, 9, 11 + bob, 5, 4, c0);
    fillRect(grid, 4, 11 + bob, 4, 3, c0);
    // 尖耳與飄揚鬃毛
    drawPixelLine(grid, 11, 6 + bob, 12, 8 + bob, c1);
    drawPixelLine(grid, 13, 9 + bob, 15, 14 + bob, c1);
    // 鋸齒狀尖牙與銳眼
    setPx(grid, 8, 10 + bob, c1);
    setPx(grid, 7, 10 + bob, c2);
    setPx(grid, 5, 14 + bob, c3);
    setPx(grid, 7, 14 + bob, c3);
    // 四肢墨黑虎爪
    fillRect(grid, 12, 24 + bob, 3, 6, c0);
    fillRect(grid, 16, 24 + bob, 3, 6, c0);
    fillRect(grid, 22, 24 + bob, 3, 6, c0);
    fillRect(grid, 25, 24 + bob, 3, 5, c0);
    fillRect(grid, 11, 29 + bob, 4, 3, c1);
    fillRect(grid, 15, 29 + bob, 4, 3, c1);
    fillRect(grid, 21, 29 + bob, 4, 3, c1);
    fillRect(grid, 25, 28 + bob, 4, 3, c1);
    // 甩動墨黑長尾
    drawPixelLine(grid, 27, 19 + bob, 32, 14 + flap, c1);
    drawPixelLine(grid, 27, 20 + bob, 33, 15 + flap, c1);
    // 鼓聲波紋（青藍光弧）
    const wOff = frame === 1 ? -1 : 0;
    drawPixelLine(grid, 2 + wOff, 8, 2 + wOff, 14, c2);
    drawPixelLine(grid, 31, 8 + wOff, 33, 10 + wOff, c2);
    drawPixelLine(grid, 31, 22 - wOff, 33, 24 - wOff, c2);
    return;
  }

  if (spirit.id === 41) {
    // #41 蠱雕：暗褐巨雕、頭頂彎曲山羊角、張開雙翼與利爪、喙邊誘惑音波光圈
    drawEllipse(grid, 18, 20 + bob, 7, 6, c0);
    drawEllipse(grid, 17, 21 + bob, 4, 4, c3);
    // 巨翼展開
    drawPixelLine(grid, 18, 17 + bob, 31, 9 + flap, c0);
    drawPixelLine(grid, 19, 19 + bob, 32, 13 + flap, c0);
    drawPixelLine(grid, 20, 21 + bob, 30, 17 + flap, c1);
    drawPixelLine(grid, 15, 17 + bob, 26, 7 + flap, c0);
    // 頭部＋彎曲山羊角
    drawEllipse(grid, 12, 12 + bob, 4, 4, c0);
    drawPixelLine(grid, 12, 8 + bob, 15, 4 + bob, c1);
    drawPixelLine(grid, 15, 4 + bob, 18, 6 + bob, c1);
    drawPixelLine(grid, 10, 8 + bob, 12, 4 + bob, c3);
    // 銳喙與紅眼
    drawPixelLine(grid, 8, 12 + bob, 5, 14 + bob, c1);
    setPx(grid, 10, 11 + bob, c2);
    // 張開利爪
    drawPixelLine(grid, 14, 26 + bob, 11, 31 + bob, c1);
    drawPixelLine(grid, 15, 26 + bob, 15, 31 + bob, c1);
    drawPixelLine(grid, 21, 26 + bob, 19, 31 + bob, c1);
    drawPixelLine(grid, 22, 26 + bob, 24, 31 + bob, c1);
    // 誘惑音波光圈（紅金閃動）
    const r = frame === 1 ? 2 : 1;
    setPx(grid, 3, 12 + bob, c2);
    setPx(grid, 2, 14 + bob, c1);
    setPx(grid, 3, 16 + bob, c2);
    setPx(grid, 5 - r, 10 + bob, c1);
    return;
  }

  if (spirit.id === 42) {
    // #42 鴸：蒼青貓頭鷹、雙翼末端長出五指人手利爪、眼神銳利幽光
    drawEllipse(grid, 18, 21 + bob, 7, 7, c0);
    drawEllipse(grid, 17, 22 + bob, 4, 5, c3);
    // 貓頭鷹圓頭與耳羽
    drawEllipse(grid, 17, 11 + bob, 6, 5, c0);
    drawPixelLine(grid, 12, 6 + bob, 13, 8 + bob, c3);
    drawPixelLine(grid, 22, 6 + bob, 21, 8 + bob, c3);
    // 銳利幽光雙眼與短喙
    fillRect(grid, 13, 10 + bob, 2, 2, c2);
    fillRect(grid, 18, 10 + bob, 2, 2, c2);
    setPx(grid, 16, 13 + bob, c1);
    // 左翼＋末端人類五指利爪
    drawPixelLine(grid, 12, 19 + bob, 5, 16 + flap, c0);
    drawPixelLine(grid, 12, 21 + bob, 6, 19 + flap, c0);
    // 五指爪（膚橘 c1）
    setPx(grid, 3, 14 + flap, c1);
    setPx(grid, 2, 16 + flap, c1);
    setPx(grid, 3, 18 + flap, c1);
    setPx(grid, 4, 20 + flap, c1);
    fillRect(grid, 4, 16 + flap, 2, 3, c1);
    // 右翼＋五指利爪
    drawPixelLine(grid, 24, 19 + bob, 30, 16 + flap, c0);
    drawPixelLine(grid, 24, 21 + bob, 29, 19 + flap, c0);
    setPx(grid, 32, 14 + flap, c1);
    setPx(grid, 33, 16 + flap, c1);
    setPx(grid, 32, 18 + flap, c1);
    setPx(grid, 31, 20 + flap, c1);
    fillRect(grid, 30, 16 + flap, 2, 3, c1);
    // 雙足
    fillRect(grid, 14, 28 + bob, 2, 4, c1);
    fillRect(grid, 20, 28 + bob, 2, 4, c1);
    return;
  }

  if (spirit.id === 43) {
    // #43 欽原：巨型玄黑黃紋毒蜂、四片半透明銳翼高頻振動、紫紅劇毒尾針
    // 四片半透明銳翼（高頻振動）
    const wf = frame === 1 ? -3 : 2;
    drawEllipse(grid, 15, 10 + wf, 5, 3, c3);
    drawEllipse(grid, 22, 9 - wf, 6, 3, c3);
    drawEllipse(grid, 13, 13 - wf, 4, 2, c3);
    drawEllipse(grid, 24, 13 + wf, 4, 2, c3);
    // 蜂腹（黃黑條紋）
    drawEllipse(grid, 21, 22 + bob, 8, 5, c0);
    fillRect(grid, 17, 18 + bob, 2, 9, c1);
    fillRect(grid, 21, 18 + bob, 2, 9, c1);
    fillRect(grid, 25, 19 + bob, 2, 7, c1);
    // 胸與蜂頭（朝左）
    drawEllipse(grid, 11, 18 + bob, 4, 4, c1);
    setPx(grid, 9, 17 + bob, c2);
    setPx(grid, 10, 17 + bob, c3);
    // 觸角
    drawPixelLine(grid, 9, 14 + bob, 6, 10 + bob, c1);
    drawPixelLine(grid, 11, 14 + bob, 9, 9 + bob, c1);
    // 紫紅劇毒尾針
    drawPixelLine(grid, 29, 23 + bob, 33, 27 + bob, c2);
    drawPixelLine(grid, 28, 24 + bob, 32, 28 + bob, c2);
    if (frame === 1) {
      setPx(grid, 34, 28 + bob, c3);
      setPx(grid, 32, 30 + bob, c2);
    }
    return;
  }

  if (spirit.id === 44) {
    // #44 蜚：龐大炭黑巨牛、雪白頭部中央一隻赤紅巨眼、青綠毒蛇尾
    drawEllipse(grid, 20, 21 + bob, 9, 6, c0);
    // 粗壯四足
    fillRect(grid, 12, 26 + bob, 3, 6, c0);
    fillRect(grid, 17, 26 + bob, 3, 6, c0);
    fillRect(grid, 23, 26 + bob, 3, 6, c0);
    fillRect(grid, 27, 25 + bob, 3, 6, c0);
    // 雪白牛頭＋牛角
    drawEllipse(grid, 10, 15 + bob, 6, 5, c1);
    drawPixelLine(grid, 8, 10 + bob, 5, 6 + bob, c1);
    drawPixelLine(grid, 12, 10 + bob, 14, 6 + bob, c1);
    // 額頭中央赤紅巨眼
    fillRect(grid, 7, 13 + bob, 4, 4, c2);
    setPx(grid, 8, 14 + bob, c1);
    // 青綠毒蛇尾（擺動）
    drawPixelLine(grid, 28, 19 + bob, 32, 14 + flap, c3);
    drawPixelLine(grid, 32, 14 + flap, 30, 10 + flap, c3);
    fillRect(grid, 29, 8 + flap, 3, 3, c3);
    setPx(grid, 29, 9 + flap, c2);
    return;
  }

  if (spirit.id === 45) {
    // #45 三足烏：華麗朱金神鳥、腹下三隻赤金鳥足、烈焰雙翼、身後純白烈日
    // 純白烈日背景（雙幀閃耀光芒）
    drawEllipse(grid, 18, 15, 11, 11, c2);
    const ray = frame === 1 ? 1 : 0;
    setPx(grid, 18, 2 + ray, c0);
    setPx(grid, 18, 28 - ray, c0);
    setPx(grid, 5 + ray, 15, c0);
    setPx(grid, 31 - ray, 15, c0);
    // 烈焰雙翼（赤金 c0 + 朱紅 c1）
    drawPixelLine(grid, 16, 17 + bob, 4, 9 + flap, c1);
    drawPixelLine(grid, 16, 19 + bob, 5, 13 + flap, c0);
    drawPixelLine(grid, 16, 21 + bob, 7, 16 + flap, c1);
    drawPixelLine(grid, 20, 17 + bob, 32, 9 + flap, c1);
    drawPixelLine(grid, 20, 19 + bob, 31, 13 + flap, c0);
    drawPixelLine(grid, 20, 21 + bob, 29, 16 + flap, c1);
    // 朱金神鳥身軀與冠羽
    drawEllipse(grid, 18, 19 + bob, 5, 6, c0);
    drawEllipse(grid, 17, 12 + bob, 4, 4, c1);
    drawPixelLine(grid, 17, 7 + bob, 19, 5 + bob, c0);
    drawPixelLine(grid, 13, 12 + bob, 10, 13 + bob, c0);
    setPx(grid, 15, 11 + bob, c2);
    // 腹下三隻赤金鳥足（經典三足烏象徵！）
    drawPixelLine(grid, 14, 25 + bob, 12, 31 + bob, c3);
    drawPixelLine(grid, 18, 25 + bob, 18, 32 + bob, c3);
    drawPixelLine(grid, 22, 25 + bob, 24, 31 + bob, c3);
    fillRect(grid, 11, 31 + bob, 3, 2, c0);
    fillRect(grid, 17, 32 + bob, 3, 2, c0);
    fillRect(grid, 23, 31 + bob, 3, 2, c0);
  }
}

function buildSpiritFrame(spirit, frame = 0, shiny = false) {
  const key = `${spirit.id}_${frame}_${shiny ? 1 : 0}`;
  if (frameCache.has(key)) return frameCache.get(key);

  const effectiveSpirit = shiny ? { ...spirit, palette: SHINY_PALETTE } : spirit;
  const grid = createGrid(effectiveSpirit.gridSize || 32);

  if (effectiveSpirit.id >= 40 && effectiveSpirit.id <= 45) {
    drawAbyssSpirit(grid, effectiveSpirit, frame);
  } else {
    switch (effectiveSpirit.archetype) {
      case 'quadruped':
        drawQuadruped(grid, effectiveSpirit, frame);
        break;
      case 'bird':
        drawBird(grid, effectiveSpirit, frame);
        break;
      case 'serpent':
        drawSerpent(grid, effectiveSpirit, frame);
        break;
      case 'fish':
        drawFish(grid, effectiveSpirit, frame);
        break;
      case 'giant':
        drawGiant(grid, effectiveSpirit, frame);
        break;
      case 'orb':
      default:
        drawOrb(grid, effectiveSpirit, frame);
        break;
    }
  }

  const outlined = applyAutoOutline(grid);
  overlayBossParticles(outlined, effectiveSpirit, frame);
  frameCache.set(key, outlined);
  return outlined;
}

function paintGridToCanvas(canvas, grid, scale = 4, silhouette = false) {
  if (!canvas || !grid) return;
  const rows = grid.length;
  const cols = grid[0].length;
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  canvas.style.imageRendering = 'pixelated';

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const col = grid[y][x];
      if (!col) continue;
      ctx.fillStyle = silhouette ? SILHOUETTE_COLOR : col;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

// ==================== 公開 SpriteEngine API ====================
export const SpriteEngine = {
  ALL_SHANHAI_SPIRITS: SHANHAI_SPIRITS,
  SHINY_PALETTE,

  setShinyMode(enabled) {
    globalShinyMode = Boolean(enabled);
  },

  isShinyMode() {
    return globalShinyMode;
  },

  getSpiritById(spiritId) {
    return SHANHAI_BY_ID[Number(spiritId)] || SHANHAI_SPIRITS[0];
  },

  getSpiritByGymStage(gymId, stage, subMode = null) {
    return getSpiritByGymStage(gymId, stage, subMode);
  },

  /**
   * 繪製指定山海經異獸（支援全彩 / 鎏金異色 Shiny / #1E293B 未解鎖剪影 / 雙幀）
   */
  renderSprite(canvas, spiritId, { frame = 0, silhouette = false, scale = 4, shiny = globalShinyMode } = {}) {
    const spirit = this.getSpiritById(spiritId);
    const grid = buildSpiritFrame(spirit, frame ? 1 : 0, Boolean(shiny));
    paintGridToCanvas(canvas, grid, scale, silhouette);
    return spirit;
  },

  renderByGymStage(canvas, gymId, stage, opts = {}) {
    const spirit = this.getSpiritByGymStage(gymId, stage, opts.subMode || null);
    return this.renderSprite(canvas, spirit.id, opts);
  },

  stopIdleAnimation(canvas) {
    const prev = idleTimers.get(canvas);
    if (prev) {
      clearInterval(prev);
      idleTimers.delete(canvas);
    }
  },

  startIdleAnimation(canvas, spiritId, { silhouette = false, scale = 4, intervalMs = 500, shiny = undefined } = {}) {
    this.stopIdleAnimation(canvas);
    let frame = 0;
    const resolveShiny = () => (typeof shiny === 'boolean' ? shiny : globalShinyMode);
    this.renderSprite(canvas, spiritId, { frame, silhouette, scale, shiny: resolveShiny() });
    const timer = setInterval(() => {
      if (!canvas.isConnected) {
        this.stopIdleAnimation(canvas);
        return;
      }
      frame = frame === 0 ? 1 : 0;
      this.renderSprite(canvas, spiritId, { frame, silhouette, scale, shiny: resolveShiny() });
    }, intervalMs);
    idleTimers.set(canvas, timer);
  }
};

// ==================== 向下相容輔助匯出（玩家背影、伴隨山海小精靈、精靈球與徽章） ====================
const PLAYER_BACK_MATRIX = [
  '.....KKKKKK.....',
  '...KKHHHHHHKK...',
  '..KHHhHHHHhHHK..',
  '..KHHHHHHHHHHK..',
  '..KHHHHHHHHHHK..',
  '...KHSSSSSSHK...',
  '....KKSSSSKK....',
  '..KWWKBBBBKWWK..',
  '.KWWWWKBBKWWWWK.',
  'KWWgWWWKKWWWgWWK',
  'KWWgWWWTTWWWgWWK',
  'KWWgWWWTTWWWgWWK',
  '.KWWgWWWWWWgWWK.',
  '.KWWWWWWWWWWWWK.',
  '..KBBBBBBBBBBK..',
  '..KKKKKKKKKKKK..'
];

const PLAYER_PALETTE = {
  K: '#141418',
  H: '#272c3d',
  h: '#46506b',
  S: '#f2c79d',
  W: '#f7f9fc',
  g: '#d3dce8',
  B: '#223e6b',
  T: '#c93838'
};

const ELEMENT_COMPANION_ID = {
  儒家系: 1,
  道家系: 7,
  史傳系: 13,
  奏議系: 16,
  論說系: 19,
  山水系: 22,
  唐詩系: 31,
  宋詞系: 34,
  傳說系: 39
};

export function renderEnemyToCanvas(canvas, gymId, stage, scale = 4, animated = false, subMode = null) {
  const spirit = SpriteEngine.getSpiritByGymStage(gymId, stage, subMode);
  if (animated) {
    SpriteEngine.startIdleAnimation(canvas, spirit.id, { scale });
  } else {
    SpriteEngine.stopIdleAnimation(canvas);
    SpriteEngine.renderSprite(canvas, spirit.id, { frame: 0, scale });
  }
  return spirit;
}

export function renderPlayerToCanvas(canvas, scale = 8) {
  if (!canvas) return;
  const rows = PLAYER_BACK_MATRIX.length;
  const cols = PLAYER_BACK_MATRIX[0].length;
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  canvas.style.imageRendering = 'pixelated';
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const col = PLAYER_PALETTE[PLAYER_BACK_MATRIX[y][x]];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
}

export function renderCompanionToCanvas(canvas, elementType = '儒家系') {
  const spiritId = ELEMENT_COMPANION_ID[elementType] || 1;
  SpriteEngine.renderSprite(canvas, spiritId, { frame: 0, scale: 2 });
}

// 16×16 紫金仙葫蘆（開啟吸入狀態：拔去木塞，葫蘆口散發金青靈氣）
const SPIRIT_GOURD_OPEN_GRID = [
  '.....C.W.C......',
  '....CCWWWCC.....',
  '.....KKKKKK.....',
  '....KKCWWCKK....',
  '...KGGYGGGGGK...',
  '...KGGYGGGGdK...',
  '....KGGGGddK....',
  '....KKRRRRKK....',
  '...KGRRRRRRGK...',
  '..KGGYGGGGGGdK..',
  '..KGGYGGGGGGdK..',
  '..KGGGGGGGGGddK.',
  '..KGGGGGGGGddK..',
  '...KGGGGGGddK...',
  '....KKddddKK....',
  '......KKKK......'
];

// 16×16 紫金仙葫蘆（封印收服狀態：塞上木塞，葫蘆腹閃耀金色靈印）
const SPIRIT_GOURD_SEALED_GRID = [
  '......KKKK......',
  '.....KBBBBK.....',
  '.....KKKKKK.....',
  '....KKGGGGKK....',
  '...KGGYGGGGGK...',
  '...KGGYGGGGdK...',
  '....KGGGGddK....',
  '....KKRRRRKK....',
  '...KGRRRRRRGK...',
  '..KGGYGGGGGGdK..',
  '..KGGYGGWWGGdK..',
  '..KGGGGGWWGGddK.',
  '..KGGGGGGGGddK..',
  '...KGGGGGGddK...',
  '....KKddddKK....',
  '......KKKK......'
];

const BADGE_GRID = [
  '......KKKK......',
  '....KKGGGGKK....',
  '...KGGCCCCGGK...',
  '..KGCWWWWWWCGK..',
  '.KGCWBBBBBBWCGK.',
  '.KGCWBCCCCBWCGK.',
  '.KGCWBCWWCBWCGK.',
  '.KGCWBCWWCBWCGK.',
  '.KGCWBCCCCBWCGK.',
  '.KGCWBBBBBBWCGK.',
  '..KGCWWWWWWCGK..',
  '...KGGCCCCGGK...',
  '....KKGGGGKK....',
  '......KKKK......'
];

const BADGE_THEMES = {
  儒家系: { main: '#1d4ed8', gem: '#38bdf8', gold: '#f59e0b' },
  道家系: { main: '#0f766e', gem: '#2dd4bf', gold: '#f59e0b' },
  史傳系: { main: '#b91c1c', gem: '#fb923c', gold: '#f59e0b' },
  奏議系: { main: '#4338ca', gem: '#818cf8', gold: '#f59e0b' },
  論說系: { main: '#0369a1', gem: '#38bdf8', gold: '#f59e0b' },
  山水系: { main: '#15803d', gem: '#4ade80', gold: '#f59e0b' },
  唐詩系: { main: '#b45309', gem: '#fcd34d', gold: '#f59e0b' },
  宋詞系: { main: '#9d174d', gem: '#f472b6', gold: '#f59e0b' },
  傳說系: { main: '#6d28d9', gem: '#fde047', gold: '#facc15' }
};

function renderMiniSvg(rows, palette, ariaLabel, extraClass = '') {
  const h = rows.length;
  const w = rows[0].length;
  const rects = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = palette[rows[y][x]];
      if (color) rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`);
    }
  }
  return `<svg class="pixel-svg ${extraClass}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="${ariaLabel}" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
}

export function getSpiritGourdSprite(sealed = false) {
  return renderMiniSvg(
    sealed ? SPIRIT_GOURD_SEALED_GRID : SPIRIT_GOURD_OPEN_GRID,
    {
      K: '#141418',
      G: '#eab308',
      Y: '#fef08a',
      d: '#b45309',
      R: '#dc2626',
      B: '#78350f',
      C: '#38bdf8',
      W: '#ffffff'
    },
    sealed ? '仙葫蘆（已收服封印）像素圖示' : '仙葫蘆（開啟吸入）像素圖示',
    'sprite-gourd'
  );
}

export function getSpiritBallSprite(sealed = false) {
  return getSpiritGourdSprite(sealed);
}

export function getBadgeSprite(elementType = '儒家系', label = '道館徽章') {
  const t = BADGE_THEMES[elementType] || BADGE_THEMES['儒家系'];
  return renderMiniSvg(
    BADGE_GRID,
    { K: '#141418', G: t.gold, C: t.gem, W: '#fef9c3', B: t.main },
    label,
    'sprite-badge'
  );
}
