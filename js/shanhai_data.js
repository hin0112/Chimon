// js/shanhai_data.js — 39 隻《山海經》異獸外觀參數與 4 色 HEX 調色盤資料庫
// 調色盤順序嚴格對應：[主色 c0, 副色 c1, 點綴色 c2, 高光色 c3]

export const SHANHAI_SPIRITS = [
  // 道館 1：《論仁、論孝、論君子》（lunren）
  {
    id: 1, code: '#01', name: '鹿蜀', gymId: 'lunren', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#EAB308', '#1F2937', '#DC2626', '#FEFCE8'],
    features: { bodyShape: 'horse', horns: 1, hornColor: 3, stripes: true, tails: 1, tailStyle: 'fluffyUp', tailColor: 2 }
  },
  {
    id: 2, code: '#02', name: '騶吾', gymId: 'lunren', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#F8FAFC', '#18181B', '#FDE047', '#94A3B8'],
    features: { bodyShape: 'tiger', stripes: true, tails: 1, tailStyle: 'giantArc', tailColor: 0, eyeColor: 2 }
  },
  {
    id: 3, code: '#03', name: '鳳凰', gymId: 'lunren', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'bird', palette: ['#EF4444', '#FACC15', '#0284C7', '#FFFFFF'],
    features: { crest: 3, wings: 2, tailStyle: 'peacockFan', sparkles: true }
  },

  // 道館 2：《魚我所欲也》（yuwo）
  {
    id: 4, code: '#04', name: '赤鱬', gymId: 'yuwo', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'fish', palette: ['#F87171', '#FDBA74', '#FFFBEB', '#7DD3FC'],
    features: { humanFace: true, sleeveFins: true, bubbles: true }
  },
  {
    id: 5, code: '#05', name: '狍鴞（饕餮）', gymId: 'yuwo', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#4D7C0F', '#4B5563', '#DC2626', '#F5F5F4'],
    features: { bodyShape: 'sheep', humanFace: true, curvedHorns: true, armpitEyes: true, tails: 1 }
  },
  {
    id: 6, code: '#06', name: '九尾狐', gymId: 'yuwo', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'quadruped', palette: ['#F8FAFC', '#E11D48', '#FBBF24', '#64748B'],
    features: { bodyShape: 'fox', tails: 9, tailStyle: 'radialFire', tailTipColor: 1, foxEars: true }
  },

  // 道館 3：《逍遙遊》（xiaoyao）
  {
    id: 7, code: '#07', name: '贏魚', gymId: 'xiaoyao', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'fish', palette: ['#0EA5E9', '#F1F5F9', '#67E8F9', '#1E3A8A'],
    features: { wings: 2, wingColor: 1, splash: true, glide: true }
  },
  {
    id: 8, code: '#08', name: '乘黃', gymId: 'xiaoyao', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#FACC15', '#EA580C', '#FFFFFF', '#78350F'],
    features: { bodyShape: 'fox', backHorns: true, cloudFeet: true, tails: 1, foxEars: true }
  },
  {
    id: 9, code: '#09', name: '帝江', gymId: 'xiaoyao', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'orb', palette: ['#FBBF24', '#DC2626', '#FB923C', '#713F12'],
    features: { faceless: true, legs: 6, wings: 4 }
  },

  // 道館 4：《勸學》（quanxue）
  {
    id: 10, code: '#10', name: '狌狌', gymId: 'quanxue', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'giant', palette: ['#78350F', '#FFFFFF', '#FDE68A', '#D97706'],
    features: { variant: 'monkey', whiteEars: true, crouch: true }
  },
  {
    id: 11, code: '#11', name: '精衛', gymId: 'quanxue', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'bird', palette: ['#18181B', '#F8FAFC', '#EF4444', '#94A3B8'],
    features: { crest: 2, stoneInBeak: true, redClaws: true, wings: 2 }
  },
  {
    id: 12, code: '#12', name: '應龍', gymId: 'quanxue', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'serpent', palette: ['#0D9488', '#EAB308', '#FEF08A', '#1E293B'],
    features: { dragon: true, wings: 2, wingColor: 1, rainLightning: true, heads: 1 }
  },

  // 道館 5：《廉頗藺相如列傳》（lianpo）
  {
    id: 13, code: '#13', name: '猙', gymId: 'lianpo', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#DC2626', '#FEFCE8', '#7F1D1D', '#18181B'],
    features: { bodyShape: 'leopard', horns: 1, hornColor: 1, tails: 5, tailStyle: 'whip' }
  },
  {
    id: 14, code: '#14', name: '陸吾', gymId: 'lianpo', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#1F2937', '#FACC15', '#B45309', '#EF4444'],
    features: { bodyShape: 'tiger', humanFace: true, stripes: true, tails: 9, tailStyle: 'screen' }
  },
  {
    id: 15, code: '#15', name: '比翼鳥', gymId: 'lianpo', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'bird', palette: ['#0284C7', '#EF4444', '#FACC15', '#F8FAFC'],
    features: { biyiPair: true, wings: 2 }
  },

  // 道館 6：《出師表》（chushi）
  {
    id: 16, code: '#16', name: '當康', gymId: 'chushi', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#92400E', '#FEFCE8', '#FACC15', '#F472B6'],
    features: { bodyShape: 'boar', tusks: true, floppyEars: true, rice: true, tails: 1 }
  },
  {
    id: 17, code: '#17', name: '天馬', gymId: 'chushi', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#FFFFFF', '#38BDF8', '#94A3B8', '#FDE047'],
    features: { bodyShape: 'horse', wings: 2, wingColor: 1, rearing: true, mane: true, tails: 1 }
  },
  {
    id: 18, code: '#18', name: '開明獸', gymId: 'chushi', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'quadruped', palette: ['#D97706', '#18181B', '#DC2626', '#34D399'],
    features: { bodyShape: 'tiger', heads: 9, humanFace: true, stripes: true, tails: 1 }
  },

  // 道館 7：《師說》（shishuo）
  {
    id: 19, code: '#19', name: '耳鼠', gymId: 'shishuo', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'giant', palette: ['#9CA3AF', '#F9A8D4', '#FFFBEB', '#4B5563'],
    features: { variant: 'mouse', bigEars: true, spiralTail: true }
  },
  {
    id: 20, code: '#20', name: '朏朏', gymId: 'shishuo', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#EA580C', '#FFFFFF', '#10B981', '#FEF3C7'],
    features: { bodyShape: 'cat', whiteMane: true, eyeColor: 2, tails: 1, tailStyle: 'fluffyUp' }
  },
  {
    id: 21, code: '#21', name: '灌灌', gymId: 'shishuo', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'bird', palette: ['#3730A3', '#F8FAFC', '#FACC15', '#F97316'],
    features: { speckled: true, forkedTail: true, wings: 2, musicNote: true }
  },

  // 道館 8：《始得西山宴遊記》（xishan）
  {
    id: 22, code: '#22', name: '旋龜', gymId: 'xishan', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#713F12', '#64748B', '#FDE047', '#14532D'],
    features: { bodyShape: 'turtle', eagleBeak: true, snakeTail: true }
  },
  {
    id: 23, code: '#23', name: '夫諸', gymId: 'xishan', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#F8FAFC', '#7DD3FC', '#2DD4BF', '#94A3B8'],
    features: { bodyShape: 'deer', horns: 4, hornColor: 1, waterRipple: true, tails: 1 }
  },
  {
    id: 24, code: '#24', name: '英招', gymId: 'xishan', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'quadruped', palette: ['#9A3412', '#18181B', '#FACC15', '#FEFCE8'],
    features: { bodyShape: 'horse', humanFace: true, wings: 2, tigerWings: true, rearing: true, tails: 1 }
  },

  // 道館 9：《岳陽樓記》（yueyang）
  {
    id: 25, code: '#25', name: '何羅魚', gymId: 'yueyang', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'fish', palette: ['#1D4ED8', '#F1F5F9', '#10B981', '#FFFFFF'],
    features: { tenBodies: true, splash: true }
  },
  {
    id: 26, code: '#26', name: '化蛇', gymId: 'yueyang', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'serpent', palette: ['#15803D', '#581C87', '#64748B', '#38BDF8'],
    features: { humanFace: true, wings: 2, wingColor: 1, waterJet: true, heads: 1 }
  },
  {
    id: 27, code: '#27', name: '天吳', gymId: 'yueyang', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'quadruped', palette: ['#0D9488', '#FACC15', '#1E3A8A', '#F8FAFC'],
    features: { bodyShape: 'tiger', heads: 8, tails: 8, tailStyle: 'radialStriped', stripes: true }
  },

  // 道館 10：《六國論》（liuguo）
  {
    id: 28, code: '#28', name: '畢方', gymId: 'liuguo', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'bird', palette: ['#0284C7', '#EF4444', '#FFFFFF', '#FACC15'],
    features: { crane: true, singleLeg: true, fireInBeak: true, redSpots: true, wings: 2 }
  },
  {
    id: 29, code: '#29', name: '相柳', gymId: 'liuguo', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'serpent', palette: ['#059669', '#6B21A8', '#E2E8F0', '#DC2626'],
    features: { heads: 9, humanFace: true, poisonMist: true }
  },
  {
    id: 30, code: '#30', name: '朱厭', gymId: 'liuguo', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'giant', palette: ['#F8FAFC', '#DC2626', '#1F2937', '#F97316'],
    features: { variant: 'ape', whiteHead: true, redFeet: true, fireSparks: true }
  },

  // 道館 11：《詩三首》（shisanshou）
  {
    id: 31, code: '#31', name: '孟極', gymId: 'shisanshou', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#F1F5F9', '#18181B', '#1E3A8A', '#38BDF8'],
    features: { bodyShape: 'leopard', crouch: true, foreheadSpot: true, bamboo: true, tails: 1 }
  },
  {
    id: 32, code: '#32', name: '讙', gymId: 'shisanshou', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#4C1D95', '#FACC15', '#E2E8F0', '#EF4444'],
    features: { bodyShape: 'cat', cyclopsEye: true, tails: 3, tailStyle: 'silverFan' }
  },
  {
    id: 33, code: '#33', name: '肥遺', gymId: 'shisanshou', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'serpent', palette: ['#CA8A04', '#9A3412', '#DC2626', '#451A03'],
    features: { heads: 2, wings: 4, wingColor: 1, crackedEarth: true }
  },

  // 道館 12：《詞三首》（cisanshou）
  {
    id: 34, code: '#34', name: '青鳥', gymId: 'cisanshou', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'bird', palette: ['#10B981', '#7DD3FC', '#FACC15', '#FFFFFF'],
    features: { longTail: true, scrollInClaw: true, wings: 2 }
  },
  {
    id: 35, code: '#35', name: '鸞鳥', gymId: 'cisanshou', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'bird', palette: ['#E11D48', '#FACC15', '#16A34A', '#FCE7F3'],
    features: { crest: 3, tailStyle: 'peacockFan', wings: 2, sparkles: true }
  },
  {
    id: 36, code: '#36', name: '夔', gymId: 'cisanshou', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'quadruped', palette: ['#64748B', '#FACC15', '#1E3A8A', '#FFFFFF'],
    features: { bodyShape: 'ox', singleLeg: true, waveBase: true, thunderRoar: true, tails: 1 }
  },

  // 道館 13：《跨篇章綜合（隱藏冠軍道館）》（hidden_cross）
  {
    id: 37, code: '#37', name: '窮奇', gymId: 'hidden_cross', stage: 1, role: '前鋒', isBoss: false, gridSize: 32,
    archetype: 'quadruped', palette: ['#991B1B', '#18181B', '#F5F5F4', '#FACC15'],
    features: { bodyShape: 'tiger', wings: 2, wingColor: 1, backSpikes: true, tails: 1 }
  },
  {
    id: 38, code: '#38', name: '刑天', gymId: 'hidden_cross', stage: 2, role: '中堅', isBoss: false, gridSize: 32,
    archetype: 'giant', palette: ['#B45309', '#334155', '#DC2626', '#FACC15'],
    features: { variant: 'headless', shieldAxe: true }
  },
  {
    id: 39, code: '#39', name: '燭陰（燭龍）', gymId: 'hidden_cross', stage: 3, role: '王牌', isBoss: true, gridSize: 36,
    archetype: 'serpent', palette: ['#DC2626', '#FACC15', '#FFFFFF', '#18181B'],
    features: { sunWheel: true, humanFace: true, beamEye: true, heads: 1 }
  },

  // 道館 14：《山海終極試煉》— 模式一：跨篇章大亂鬥（#40–#42）
  {
    id: 40, code: '#40', name: '駁', gymId: 'hidden_abyss', subMode: 'chaos', stage: 1, role: '大亂鬥前鋒', isBoss: false, gridSize: 36,
    archetype: 'quadruped', palette: ['#F8FAFC', '#18181B', '#38BDF8', '#94A3B8'],
    features: { bodyShape: 'horse', sawFangs: true, tigerClaws: true, tails: 1, tailStyle: 'blackWhip', drumWaves: true }
  },
  {
    id: 41, code: '#41', name: '蠱雕', gymId: 'hidden_abyss', subMode: 'chaos', stage: 2, role: '大亂鬥中堅', isBoss: false, gridSize: 36,
    archetype: 'bird', palette: ['#78350F', '#FACC15', '#DC2626', '#FEF3C7'],
    features: { goatHorns: true, sonicRings: true, wings: 2, fierceTalons: true }
  },
  {
    id: 42, code: '#42', name: '鴸', gymId: 'hidden_abyss', subMode: 'chaos', stage: 3, role: '大亂鬥王牌', isBoss: true, gridSize: 36,
    archetype: 'bird', palette: ['#0F766E', '#FDBA74', '#FDE047', '#1E293B'],
    features: { owl: true, handWings: true, wings: 2, glowEyes: true }
  },

  // 道館 14：《山海終極試煉》— 模式二：零容錯死亡模式（#43–#45）
  {
    id: 43, code: '#43', name: '欽原', gymId: 'hidden_abyss', subMode: 'death', stage: 1, role: '死亡前鋒', isBoss: false, gridSize: 36,
    archetype: 'bird', palette: ['#EAB308', '#18181B', '#A855F7', '#F8FAFC'],
    features: { wasp: true, fourWings: true, stinger: true }
  },
  {
    id: 44, code: '#44', name: '蜚', gymId: 'hidden_abyss', subMode: 'death', stage: 2, role: '死亡中堅', isBoss: false, gridSize: 36,
    archetype: 'quadruped', palette: ['#1F2937', '#F8FAFC', '#DC2626', '#10B981'],
    features: { bodyShape: 'ox', whiteHeadCyclops: true, snakeTail: true, tailColor: 3 }
  },
  {
    id: 45, code: '#45', name: '三足烏', gymId: 'hidden_abyss', subMode: 'death', stage: 3, role: '終極王牌', isBoss: true, gridSize: 36,
    archetype: 'bird', palette: ['#F59E0B', '#DC2626', '#FFFFFF', '#78350F'],
    features: { sunCrow: true, threeLegs: true, sunBackdrop: true, wings: 2, sparkles: true }
  }
];

export const SHANHAI_BY_ID = Object.fromEntries(SHANHAI_SPIRITS.map((s) => [s.id, s]));

export function getSpiritByGymStage(gymId, stage, subMode = null) {
  if (subMode) {
    const exact = SHANHAI_SPIRITS.find(
      (s) => s.gymId === gymId && s.subMode === subMode && s.stage === Number(stage)
    );
    if (exact) return exact;
  }
  return (
    SHANHAI_SPIRITS.find((s) => s.gymId === gymId && s.stage === Number(stage)) ||
    SHANHAI_SPIRITS[0]
  );
}
