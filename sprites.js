// sprites.js — 內嵌 SVG 原創像素畫繪製模組（無外部圖片依賴）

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
      // 合併同行相鄰同色像素，減少 SVG 節點數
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
  K: '#181e2c', // 輪廓黑
  H: '#272c3d', // 黑髮主色
  h: '#46506b', // 頭髮高光
  S: '#f2c79d', // 頸部膚色
  W: '#f7f9fc', // 白恤衫（香港中學校服）
  g: '#d3dce8', // 恤衫陰影與書包帶
  B: '#223e6b', // 深藍校服領口／褲子
  T: '#c93838', // 紅藍校徽點綴
  A: '#3b6ea5'  // 校徽藍
};

// 2. Lv.1 藍草芽（青藍靈第一階段）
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

const STAGE1_PALETTE = {
  K: '#162030',
  G: '#35b872', // 嫩草綠
  g: '#7ef0a8', // 葉片高光
  B: '#2b6cb0', // 蓼藍青
  b: '#63b3ed', // 青藍高光
  W: '#ffffff', // 眼白
  P: '#f687b3', // 腮紅
  d: '#1d497a', // 底部陰影
  D: '#1a365d'
};

// 3. Lv.2 冰寒靈（青藍靈第二階段）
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

const STAGE2_PALETTE = {
  K: '#142338',
  C: '#5ce1e6', // 冰晶青
  W: '#eefcff', // 霜雪高光
  B: '#2563eb'  // 寒冰深藍
};

// 4. Lv.3 館主荀子與「積土巨龍」（24×20 BOSS 像素圖）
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

const STAGE3_PALETTE = {
  K: '#161b26',
  R: '#2c3e50', // 荀子儒冠
  S: '#f4cba0', // 荀子膚色
  W: '#f0f4f8', // 白鬚與竹簡白邊
  B: '#1e4e79', // 荀子深青儒袍與龍鱗青
  y: '#d9a441', // 竹簡與金飾
  C: '#38bdf8', // 青藍龍首與龍氣
  G: '#f6c445', // 龍角金
  Y: '#fde047', // 巨龍金眼
  T: '#9c6644', // 積土成山土褐色
  O: '#c68b59', // 積土亮面
  d: '#1b263b'  // 袍底陰影
};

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
  R: '#2563eb', // 青藍球蓋
  r: '#7dd3fc', // 高光
  W: '#fbfaf2', // 象牙白下蓋
  g: '#cbd5e1', // 下蓋陰影
  G: '#f59e0b'  // 中央金色書卷扣
};

// 6. 勸學徽章（青藍竹簡與冰晶像素徽章）
const BADGE_QUANXUE_GRID = [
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

const BADGE_PALETTE = {
  K: '#1a202c',
  G: '#f59e0b', // 金框
  C: '#38bdf8', // 冰青
  W: '#fef9c3', // 亮光
  B: '#1d4ed8'  // 深藍核心
};

export function getPlayerSprite() {
  return renderPixelGrid(PLAYER_BACK_GRID, PLAYER_PALETTE, '身穿香港中學校服背影的文言訓練家', 'sprite-player');
}

export function getEnemySprite(spriteId) {
  switch (spriteId) {
    case 'stage1':
      return renderPixelGrid(STAGE1_GRID, STAGE1_PALETTE, 'Lv.1 藍草芽像素文靈', 'sprite-enemy');
    case 'stage2':
      return renderPixelGrid(STAGE2_GRID, STAGE2_PALETTE, 'Lv.2 冰寒靈像素文靈', 'sprite-enemy');
    case 'stage3':
    default:
      return renderPixelGrid(STAGE3_GRID, STAGE3_PALETTE, 'Lv.3 館主荀子與積土巨龍像素圖', 'sprite-enemy sprite-boss');
  }
}

export function getSpiritBallSprite() {
  return renderPixelGrid(SPIRIT_BALL_GRID, SPIRIT_BALL_PALETTE, '文靈球像素圖示', 'sprite-ball');
}

export function getBadgeSprite() {
  return renderPixelGrid(BADGE_QUANXUE_GRID, BADGE_PALETTE, '勸學徽章像素圖示', 'sprite-badge');
}
