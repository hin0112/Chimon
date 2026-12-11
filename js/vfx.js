// js/vfx.js — 九大屬性相剋系統與 8-bit Canvas 粒子招式特效引擎

export const ELEMENT_LIST = [
  '儒家系',
  '道家系',
  '史傳系',
  '奏議系',
  '論說系',
  '山水系',
  '唐詩系',
  '宋詞系',
  '傳說系'
];

// 屬性相剋表（攻擊方 -> 被剋防禦方列表）
const SUPER_EFFECTIVE_MAP = {
  儒家系: ['論說系', '奏議系'],
  道家系: ['儒家系', '山水系'],
  史傳系: ['道家系', '唐詩系'],
  論說系: ['史傳系', '宋詞系'],
  奏議系: ['史傳系', '論說系'],
  山水系: ['唐詩系', '宋詞系'],
  唐詩系: ['儒家系', '奏議系'],
  宋詞系: ['道家系', '唐詩系'],
  傳說系: []
};

/**
 * 計算九大屬性相剋倍率
 * @param {string} attackEl 玩家出戰屬性
 * @param {string} defendEl 敵方山海小精靈屬性
 * @param {number} [combo=0] 玩家當前連擊數（用於傳說系「文心共振」）
 */
export function getTypeEffectiveness(attackEl, defendEl, combo = 0) {
  if (defendEl === '傳說系') {
    if (combo >= 3) {
      return {
        multiplier: 1.5,
        kind: 'resonance',
        label: '★ 文心共振！破防 1.5x！',
        shortBadge: '★ 3連擊破防 1.5x'
      };
    }
    return {
      multiplier: 1.0,
      kind: 'normal',
      label: '命中目標！（達 3 連擊可觸發文心共振）',
      shortBadge: '● 3連擊破防'
    };
  }

  const strongAgainst = SUPER_EFFECTIVE_MAP[attackEl] || [];
  if (strongAgainst.includes(defendEl)) {
    return {
      multiplier: 1.5,
      kind: 'super',
      label: '★ SUPER EFFECTIVE! 效果拔群！',
      shortBadge: '▲ 剋制 1.5x'
    };
  }

  const weakAgainst = SUPER_EFFECTIVE_MAP[defendEl] || [];
  if (weakAgainst.includes(attackEl)) {
    return {
      multiplier: 0.75,
      kind: 'weak',
      label: '效果一般…（建議切換剋制屬性）',
      shortBadge: '▼ 微弱 0.75x'
    };
  }

  return {
    multiplier: 1.0,
    kind: 'normal',
    label: '命中弱點！',
    shortBadge: '● 普通 1.0x'
  };
}

/**
 * 取得可剋制指定防禦屬性的推薦攻擊屬性列表
 */
export function getCountersFor(defendEl) {
  return Object.entries(SUPER_EFFECTIVE_MAP)
    .filter(([, targets]) => targets.includes(defendEl))
    .map(([atk]) => atk);
}

// ==================== 九大屬性 8-bit 粒子招式特效（Canvas Overlay） ====================
function makeParticles(count, factory) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(factory(i, count));
  }
  return list;
}

/**
 * 於指定 <canvas> 播放 0.75 秒專屬 8-bit 粒子招式特效
 * @param {HTMLCanvasElement} canvas
 * @param {string} elementType
 * @param {{ targetX?: number, targetY?: number, originX?: number, originY?: number, duration?: number }} [opts]
 */
export function playElementVfx(canvas, elementType, opts = {}) {
  if (!canvas) return Promise.resolve();

  const rect = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width || canvas.width || 480));
  const h = Math.max(160, Math.round(rect.height || canvas.height || 220));
  canvas.width = w;
  canvas.height = h;
  canvas.style.imageRendering = 'pixelated';

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const duration = opts.duration || 760;
  const tx = opts.targetX ?? Math.round(w * 0.74);
  const ty = opts.targetY ?? Math.round(h * 0.34);
  const ox = opts.originX ?? Math.round(w * 0.24);
  const oy = opts.originY ?? Math.round(h * 0.76);

  // 預先生成粒子種子
  const particles = makeParticles(34, (i, total) => {
    const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
    const speed = 35 + Math.random() * 95;
    return {
      angle,
      speed,
      offsetX: (Math.random() - 0.5) * 90,
      offsetY: (Math.random() - 0.5) * 60,
      size: Math.random() > 0.45 ? 6 : 4,
      phase: Math.random() * Math.PI * 2,
      glyph: ['仁', '禮', '義'][i % 3]
    };
  });

  if (canvas._vfxRaf) {
    cancelAnimationFrame(canvas._vfxRaf);
  }

  return new Promise((resolve) => {
    const start = performance.now();

    function drawPixelRect(x, y, size, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, size, size);
    }

    function frame(now) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      ctx.clearRect(0, 0, w, h);

      switch (elementType) {
        case '儒家系': {
          // 金色竹簡光柱從天而降＋四散「仁／禮／義」像素光點
          const beamW = Math.max(8, Math.round((1 - Math.abs(t - 0.4) * 1.4) * 52));
          if (t < 0.78) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
            ctx.fillRect(tx - beamW / 2, 0, beamW, ty + 44);
            ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
            ctx.fillRect(tx - beamW / 4, 0, beamW / 2, ty + 40);
          }
          particles.forEach((p, idx) => {
            const dist = p.speed * t * 1.1;
            const px = tx + Math.cos(p.angle) * dist;
            const py = ty + Math.sin(p.angle) * dist - t * 14;
            if (idx < 6) {
              ctx.fillStyle = idx % 2 === 0 ? '#dc2626' : '#f59e0b';
              ctx.font = 'bold 14px "DotGothic16", sans-serif';
              ctx.fillText(p.glyph, Math.round(px), Math.round(py));
            } else {
              drawPixelRect(px, py, p.size, idx % 2 === 0 ? '#fde047' : '#f59e0b');
            }
          });
          break;
        }

        case '道家系': {
          // 青白色太極雙魚像素粒子旋轉擴散成雲霧漩渦
          const radius = 14 + t * 68;
          particles.forEach((p, idx) => {
            const a = p.angle + t * 5.2;
            const r = radius * (0.45 + (idx % 5) * 0.14);
            const px = tx + Math.cos(a) * r;
            const py = ty + Math.sin(a) * r * 0.72;
            const color = idx % 2 === 0 ? '#2dd4bf' : '#f8fafc';
            drawPixelRect(px, py, p.size + 2, color);
          });
          break;
        }

        case '史傳系': {
          // 赤金雙色像素劍氣交叉斬擊＋青銅盾光閃現
          const len = 76;
          const prog = Math.min(1, t * 1.8);
          for (let s = 0; s < 16; s++) {
            const k = (s / 15) * prog;
            drawPixelRect(tx - len / 2 + k * len, ty - len / 2 + k * len, 6, s % 2 === 0 ? '#dc2626' : '#facc15');
            drawPixelRect(tx + len / 2 - k * len, ty - len / 2 + k * len, 6, s % 2 === 0 ? '#facc15' : '#ef4444');
          }
          if (t > 0.35 && t < 0.85) {
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 4;
            const r = 18 + (t - 0.35) * 48;
            ctx.strokeRect(tx - r, ty - r, r * 2, r * 2);
          }
          break;
        }

        case '奏議系': {
          // 銀白色羽毛扇風刃斜切敵方＋像素八卦光環爆發
          for (let i = 0; i < 3; i++) {
            const shift = (t * 140 - i * 26);
            for (let s = 0; s < 10; s++) {
              drawPixelRect(tx - 60 + shift + s * 4, ty + 30 - s * 7, 5, s % 2 === 0 ? '#f8fafc' : '#93c5fd');
            }
          }
          const ringR = 16 + t * 54;
          for (let k = 0; k < 8; k++) {
            const a = (Math.PI * 2 * k) / 8 + t * 1.6;
            drawPixelRect(tx + Math.cos(a) * ringR, ty + Math.sin(a) * ringR, 7, '#6366f1');
            drawPixelRect(tx + Math.cos(a) * (ringR - 8), ty + Math.sin(a) * (ringR - 8), 5, '#fef08a');
          }
          break;
        }

        case '論說系': {
          // 巨型墨汁像素浪花噴濺＋紅色句讀印章重擊蓋印
          particles.forEach((p, idx) => {
            const dist = p.speed * t * 1.15;
            const px = tx + Math.cos(p.angle) * dist;
            const py = ty + Math.sin(p.angle) * dist + t * t * 35;
            drawPixelRect(px, py, p.size + 2, idx % 4 === 0 ? '#475569' : '#0f172a');
          });
          if (t > 0.22) {
            const stampSize = 44;
            ctx.fillStyle = 'rgba(220, 38, 38, 0.88)';
            ctx.fillRect(tx - stampSize / 2, ty - stampSize / 2, stampSize, stampSize);
            ctx.strokeStyle = '#fef2f2';
            ctx.lineWidth = 3;
            ctx.strokeRect(tx - stampSize / 2 + 4, ty - stampSize / 2 + 4, stampSize - 8, stampSize - 8);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px "DotGothic16", sans-serif';
            ctx.fillText('句讀', tx - 18, ty + 7);
          }
          break;
        }

        case '山水系': {
          // 碧綠色像素水墨波濤從左下湧向右上並激起白點浪花
          const waveX = ox + (tx - ox) * t;
          const waveY = oy + (ty - oy) * t;
          particles.forEach((p, idx) => {
            const px = waveX + p.offsetX * 0.75 + Math.sin(t * 10 + p.phase) * 10;
            const py = waveY + p.offsetY * 0.55 - Math.abs(Math.cos(t * 8 + p.phase)) * 12;
            const color = idx % 3 === 0 ? '#f8fafc' : idx % 2 === 0 ? '#14b8a6' : '#15803d';
            drawPixelRect(px, py, p.size + 2, color);
          });
          break;
        }

        case '唐詩系': {
          // 銀色彎月刀光橫掃＋紫色星塵墜落
          const sweepX = tx - 70 + t * 140;
          for (let a = -0.9; a <= 0.9; a += 0.16) {
            const mx = sweepX + Math.cos(a) * 28;
            const my = ty + Math.sin(a) * 34;
            drawPixelRect(mx, my, 6, '#f8fafc');
            drawPixelRect(mx - 4, my, 4, '#c4b5fd');
          }
          particles.forEach((p, idx) => {
            const px = tx + p.offsetX * 1.2;
            const py = ty - 45 + t * 110 + (idx % 5) * 6;
            drawPixelRect(px, py, p.size, idx % 2 === 0 ? '#a78bfa' : '#fde047');
          });
          break;
        }

        case '宋詞系': {
          // 暖金色元宵煙火星雨由上而下爆散＋飄落像素花瓣
          particles.forEach((p, idx) => {
            const dist = p.speed * t * 1.1;
            const px = tx + Math.cos(p.angle) * dist;
            const py = ty - 15 + Math.sin(p.angle) * dist + t * t * 48;
            const color = idx % 3 === 0 ? '#f472b6' : idx % 2 === 0 ? '#fde047' : '#f59e0b';
            drawPixelRect(px, py, p.size, color);
          });
          break;
        }

        case '傳說系':
        default: {
          // 紫金雙色像素雷電交錯＋短暫反色閃光
          if (t < 0.22 || (t > 0.35 && t < 0.45)) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
            ctx.fillRect(0, 0, w, h);
          }
          for (let bolt = 0; bolt < 3; bolt++) {
            let bx = tx - 40 + bolt * 40;
            let by = 0;
            for (let step = 0; step < 12; step++) {
              const nx = bx + (step % 2 === 0 ? 12 : -12);
              const ny = by + (ty + 30) / 12;
              drawPixelRect(nx, ny, 6, bolt % 2 === 0 ? '#fde047' : '#a855f7');
              bx = nx;
              by = ny;
            }
          }
          particles.forEach((p, idx) => {
            const dist = p.speed * t * 1.25;
            drawPixelRect(
              tx + Math.cos(p.angle) * dist,
              ty + Math.sin(p.angle) * dist,
              p.size + 1,
              idx % 2 === 0 ? '#c084fc' : '#fef08a'
            );
          });
          break;
        }
      }

      if (t < 1) {
        canvas._vfxRaf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        canvas._vfxRaf = null;
        resolve();
      }
    }

    canvas._vfxRaf = requestAnimationFrame(frame);
  });
}
