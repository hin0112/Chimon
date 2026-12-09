// sprites.js — 內嵌 SVG 原創像素畫繪製模組（支援全 12 道館＋隱藏冠軍多屬性配色）

function renderPixelGrid(rows, palette, ariaLabel = '像素角色', extraClass = '') {
  const height = rows.length;
  const width = rows[0].length;
  const rects = [];

  for (let y = 0; y < height; y++) {
    const row = rows[y];
    let x = 0;
    while (x < width) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < width && row[x + run] === ch) {
        run++;
      }
      rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }

  return `<svg class="pixel-svg ${extraClass}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" role="img" aria-label="${ariaLabel}" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
}

// 九大文言屬性像素調色盤
const ELEMENT_THEMES = {
  儒家系: { main: '#2563eb', light: '#60a5fa', dark: '#1d4ed8', accent: '#35b872', gem: '#38bdf8' },
  道家系: { main: '#0d9488', light: '#5eead4', dark: '#115e59', accent: '#a7f3d0', gem: '#2dd4bf' },
  史傳系: { main: '#b91c1c', light: '#f87171', dark: '#7f1d1d', accent: '#f59e0b', gem: '#fb923c' },
  奏議系: { main: '#4338ca', light: '#818cf8', dark: '#312e81', accent: '#fbbf24', gem: '#6366f1' },
  論說系: { main: '#0369a1', light: '#38bdf8', dark: '#0c4a6e', accent: '#f97316', gem: '#0ea5e9' },
  山水系: { main: '#15803d', light: '#4ade80', dark: '#14532d', accent: '#38bdf8', gem: '#22c55e' },
  唐詩系: { main: '#d97706', light: '#fcd34d', dark: '#92400e', accent: '#fb7185', gem: '#f59e0b' },
  宋詞系: { main: '#9d174d', light: '#f472b6', dark: '#831843', accent: '#fde047', gem: '#ec4899' },
  傳說系: { main: '#b45309', light: '#fde047', dark: '#78350f', accent: '#38bdf8', gem: '#facc15' }
};

function getTheme(elementType) {
  return ELEMENT_THEMES[elementType] || ELEMENT_THEMES['儒家系'];
}

// 1. 玩家角色（背影）：身穿香港中學校服背影的「文言訓練家」
const PLAYER_BACK_GRID = [
  '......KKKKKK......',
  '....KKHHHHHHKK....',
  '...KHHHHHHHHHHK...',
  '..KHHhHHHHHHhHHK..',
  '..KHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHK..',
  '...KHHSSSSSSHHK...',
  '....KKSSSSSSKK....',
  '...KWWKBBBBKWWK...',
  '..KWWWWKBBKWWWWK..',
  '.KWWWWWWKKWWWWWWK.',
  '.KWWgWWWWWWWWgWWK.',
  '.KWWgWWWTTWWAgWWK.',
  '.KWWgWWWTTWWAgWWK.',
  '.KWWgWWWWWWWWgWWK.',
  '..KWWWWWWWWWWWWK..',
  '..KBBBBBBBBBBBBK..'
];

const PLAYER_PALETTE = {
  K: '#181e2c',
  H: '#272c3d',
  h: '#46506b',
  S: '#f2c79d',
  W: '#f7f9fc',
  g: '#d3dce8',
  B: '#223e6b',
  T: '#c93838',
  A: '#3b6ea5'
};

// 2. Lv.1 初階文靈
const STAGE1_GRID = [
  '........KK..KK....',
  '.......KGGKKGGK...',
  '......KGGgKGgGGK..',
  '.......KKgKgGKK...',
  '.........KGGK.....',
  '......KKKKKKK.....',
  '.....KBBBBBBBK....',
  '....KBBbBBBBBBK...',
  '...KBBbBBBBBBBBK..',
  '...KBBBBBBBBBBBK..',
  '...KBBKWBBBWKBBK..',
  '...KBBKKBBBKKBBK..',
  '...KBPBBBBBBBPBK..',
  '....KBBBBBBBBBK...',
  '....KddddddddDK...',
  '.....KKK...KKK....'
];

// 3. Lv.2 進階文靈
const STAGE2_GRID = [
  '........KK........',
  '.......KCCK.......',
  '....KK.KCCK.KK....',
  '...KCCKKWWKKCCK...',
  '....KCCKCCKCCK....',
  '.....KCCCCCCK.....',
  '....KCCWCCWCCK....',
  '...KCCCBBBBCCCK...',
  '..KCCBBBBBBBBCCK..',
  '..KCCBKWBBWKBCCK..',
  '..KCCBKWBBWKBCCK..',
  '...KCBBBBBBBBK....',
  '....KBBCCCCBBK....',
  '....K.KBBBBK.K....',
  '...K..KCCCCK..K...',
  '.......KKKK.......'
];

// 4. Lv.3 館主與守護神獸（24×20 BOSS 像素圖）
const STAGE3_GRID = [
  '............KK....KK....',
  '...........KGGK..KGGK...',
  '..........KCCCKKKCCCK...',
  '.........KCCCCCCCCCCCK..',
  '........KCCKYKCCCKYKCCK.',
  '........KCCCCCCCCCCCCCK.',
  '....KKKK.KCCWWKCKWWCCK..',
  '...KRRRRK.KBBBBBBBBBK...',
  '..KRRKKRRK.KTTTTTTTK....',
  '...KSSSSK.KTTBBBBTTTK...',
  '...KSKKSK.KTTTTTTTTTK...',
  '...KSSSSKKTTOOOOOOTTK...',
  '..KKWWWWKKTTBBBBBBTTK...',
  '.KBBBBBBBBKTTTTTTTTTK...',
  '.KBByBBByBKTTTOOOOTTTK..',
  '.KBBWWWWBBKTTTTTTTTTTK..',
  '.KBBBBBBBBKKBBBBBBBBK...',
  '..KBBBBBBK..KTTTTTTK....',
  '..KddKKddK...KK..KK.....',
  '..KKK..KKK..............'
];

// 5. 文靈球（書卷紋像素精靈球）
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

// 6. 道館徽章（依屬性切換核心寶石色）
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

export function getPlayerSprite() {
  return renderPixelGrid(PLAYER_BACK_GRID, PLAYER_PALETTE, '身穿香港中學校服背影的文言訓練家', 'sprite-player');
}

export function getEnemySprite(spriteId, elementType = '儒家系', label = '像素文靈') {
  const t = getTheme(elementType);

  if (spriteId === 'stage1') {
    const palette = {
      K: '#162030',
      G: t.accent,
      g: t.light,
      B: t.main,
      b: t.light,
      W: '#ffffff',
      P: '#f687b3',
      d: t.dark,
      D: '#1a202c'
    };
    return renderPixelGrid(STAGE1_GRID, palette, label, 'sprite-enemy');
  }

  if (spriteId === 'stage2') {
    const palette = {
      K: '#142338',
      C: t.gem,
      W: '#f8fafc',
      B: t.main
    };
    return renderPixelGrid(STAGE2_GRID, palette, label, 'sprite-enemy');
  }

  const palette = {
    K: '#161b26',
    R: '#2c3e50',
    S: '#f4cba0',
    W: '#f0f4f8',
    B: t.dark,
    y: '#f59e0b',
    C: t.gem,
    G: '#f6c445',
    Y: '#fde047',
    T: elementType === '傳說系' ? '#b45309' : '#9c6644',
    O: elementType === '傳說系' ? '#fcd34d' : '#c68b59',
    d: '#1b263b'
  };
  return renderPixelGrid(STAGE3_GRID, palette, label, 'sprite-enemy sprite-boss');
}

export function getSpiritBallSprite() {
  return renderPixelGrid(SPIRIT_BALL_GRID, SPIRIT_BALL_PALETTE, '文靈球像素圖示', 'sprite-ball');
}

export function getBadgeSprite(elementType = '儒家系', label = '道館徽章') {
  const t = getTheme(elementType);
  const palette = {
    K: '#1a202c',
    G: elementType === '傳說系' ? '#facc15' : '#f59e0b',
    C: t.gem,
    W: '#fef9c3',
    B: t.main
  };
  return renderPixelGrid(BADGE_GRID, palette, label, 'sprite-badge');
}
