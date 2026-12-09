// js/sprites.js — 39 隻進化文靈 Canvas 像素繪圖引擎（16x16 / 24x24 點陣矩陣）

import { SPRITE_DATA_PART1 } from './sprite_data_1.js';
import { SPRITE_DATA_PART2 } from './sprite_data_2.js';

export const ALL_SPRITES = {
  ...SPRITE_DATA_PART1,
  ...SPRITE_DATA_PART2
};

// 玩家背影（16×16 香港中學校服訓練家）
export const PLAYER_BACK_SPRITE = {
  palette: {
    K: '#181e2c',
    H: '#272c3d',
    h: '#46506b',
    S: '#f2c79d',
    W: '#f7f9fc',
    g: '#d3dce8',
    B: '#223e6b',
    T: '#c93838'
  },
  matrix: [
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
  ]
};

// 每個屬性對應的代表性迷你出戰文靈（顯示於玩家身旁）
const ELEMENT_COMPANION_SOURCE = {
  儒家系: ['lunren', 1],
  道家系: ['xiaoyao', 1],
  史傳系: ['lianpo', 1],
  奏議系: ['chushi', 1],
  論說系: ['shishuo', 1],
  山水系: ['xishan', 1],
  唐詩系: ['shisanshou', 1],
  宋詞系: ['cisanshou', 1],
  傳說系: ['hidden_cross', 1]
};

// 像素文靈球（14×14）
const SPIRIT_BALL_GRID = [
  '....KKKKKK....',
  '..KKRRRRRRKK..',
  '.KRRrRRRRRRRK.',
  '.KRRrRRRRRRRK.',
  'KRRRRRRRRRRRRK',
  'KRRRRKKKKRRRRK',
  'KKKKKWWWWKKKKK',
  'KKKKKWGGWKKKKK',
  'KWWWWKKKKWWWWK',
  'KWWWWWWWWWWWWK',
  '.KWWWWWWWWWWK.',
  '.KWWggggggWWK.',
  '..KKggggggKK..',
  '....KKKKKK....'
];

const SPIRIT_BALL_PALETTE = {
  K: '#181e2c',
  R: '#2563eb',
  r: '#7dd3fc',
  W: '#fbfaf2',
  g: '#cbd5e1',
  G: '#f59e0b'
};

// 道館徽章點陣（14×14）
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

/**
 * 共用像素點陣渲染器（HTML5 Canvas）
 * @param {HTMLCanvasElement} canvas
 * @param {string[]} matrix ASCII 像素點陣
 * @param {Record<string, string>} palette 色盤表
 * @param {number} [pixelScale] 每顆邏輯像素放大倍率（預設依矩陣自動計算：16x16->8 即 128px，24x24->7 即 168px）
 */
export function renderPixelSprite(canvas, matrix, palette, pixelScale = null) {
  if (!canvas || !Array.isArray(matrix) || matrix.length === 0) return;

  const rows = matrix.length;
  const cols = matrix[0].length;
  const scale = pixelScale || (cols >= 24 ? 7 : 8);

  canvas.width = cols * scale;
  canvas.height = rows * scale;
  canvas.style.imageRendering = 'pixelated';

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < rows; y++) {
    const row = matrix[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

export function getSpriteDef(gymId, stage) {
  const gymGroup = ALL_SPRITES[gymId] || ALL_SPRITES.quanxue;
  return gymGroup[stage] || gymGroup[1];
}

export function renderEnemyToCanvas(canvas, gymId, stage, customScale = null) {
  const def = getSpriteDef(gymId, stage);
  renderPixelSprite(canvas, def.matrix, def.palette, customScale);
  return def;
}

export function renderPlayerToCanvas(canvas, customScale = 8) {
  renderPixelSprite(canvas, PLAYER_BACK_SPRITE.matrix, PLAYER_BACK_SPRITE.palette, customScale);
}

export function renderCompanionToCanvas(canvas, elementType = '儒家系') {
  const [gymId, stage] = ELEMENT_COMPANION_SOURCE[elementType] || ['lunren', 1];
  const def = getSpriteDef(gymId, stage);
  renderPixelSprite(canvas, def.matrix, def.palette, 3); // 16x3 = 48px 迷你伴隨精靈
}

// 輔助 SVG 產生器（供小型徽章與精靈球使用）
function renderMiniSvg(rows, palette, ariaLabel, extraClass = '') {
  const h = rows.length;
  const w = rows[0].length;
  const rects = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = palette[rows[y][x]];
      if (color) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`);
      }
    }
  }
  return `<svg class="pixel-svg ${extraClass}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="${ariaLabel}" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
}

export function getSpiritBallSprite() {
  return renderMiniSvg(SPIRIT_BALL_GRID, SPIRIT_BALL_PALETTE, '文靈球像素圖示', 'sprite-ball');
}

export function getBadgeSprite(elementType = '儒家系', label = '道館徽章') {
  const t = BADGE_THEMES[elementType] || BADGE_THEMES['儒家系'];
  const palette = {
    K: '#1a202c',
    G: t.gold,
    C: t.gem,
    W: '#fef9c3',
    B: t.main
  };
  return renderMiniSvg(BADGE_GRID, palette, label, 'sprite-badge');
}
