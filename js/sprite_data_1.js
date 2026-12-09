// js/sprite_data_1.js — 單元一至單元七（21 隻原創像素文靈點陣與色盤）
// Lv.1 / Lv.2 = 16x16 矩陣；Lv.3 BOSS = 24x24 矩陣

export const SPRITE_DATA_PART1 = {
  // ==================== 1. lunren（論仁、論孝、論君子｜儒家系｜暖金、朱紅、米白） ====================
  lunren: {
    1: {
      name: '仁心芽',
      palette: { K: '#2b1d14', G: '#eab308', L: '#fef08a', R: '#dc2626', W: '#fffbeb', O: '#b45309' },
      matrix: [
        '.....KK..KK.....',
        '....KRRKKRRK....',
        '....KRRRRRRK....',
        '.....KRRRRK.....',
        '......KGGK......',
        '....KKGGGGKK....',
        '...KGLLGGGGGK...',
        '..KGLLGGGGGGGK..',
        '..KGGGGGGGGGGK..',
        '..KGGKWGGWKGK...',
        '..KGGKKGGKKGGK..',
        '..KGRGGGGGGRGK..',
        '...KGGGGGGGGK...',
        '....KOOOOOOK....',
        '.....KK..KK.....',
        '................'
      ]
    },
    2: {
      name: '禮樂靈',
      palette: { K: '#231914', G: '#f59e0b', L: '#fde68a', R: '#dc2626', W: '#faf5e8', J: '#10b981' },
      matrix: [
        '......KKKK......',
        '.....KGGGGK.....',
        '....KGLGGLGK....',
        '....KGGGGGGK....',
        '.KK.KJJJJJJK.KK.',
        'KRRKJJWWWWJJKRRK',
        'KWWKJWWKKWWJKWWK',
        'KRRKJWKWKWKJKRRK',
        'KWWKJJWWWWJJKWWK',
        '.KK.KJJJJJJK.KK.',
        '....KGGGGGGK....',
        '...KGGLGGLGGK...',
        '...KGGGGGGGGK...',
        '....KKKKKKKK....',
        '.....K.KK.K.....',
        '................'
      ]
    },
    3: {
      name: '館主孔子・克己聖龍',
      palette: { K: '#1e1612', G: '#f59e0b', L: '#fef08a', R: '#b91c1c', W: '#fffbeb', S: '#f3c699', B: '#78350f' },
      matrix: [
        '............KK....KK....',
        '...........KLLK..KLLK...',
        '..........KGGGGKKGGGGK..',
        '.........KGGLLGGGGLLGGK.',
        '........KGGKRRKGGKRRKGGK',
        '........KGGGGGGGGGGGGGGK',
        '...KKKK..KGGWWKGGKWWGGK.',
        '..KBBBBK..KRRRRRRRRRRK..',
        '.KBBKKBBK..KGGGGGGGGK...',
        '..KSSSSK..KGGLLGGLLGGK..',
        '..KSKKSK..KGGGGGGGGGGK..',
        '..KSSSSK.KGGGRRRRRRGGGK.',
        '.KKWWWWKKGGGGGGGGGGGGGGK',
        'KRRRRRRRRKGGLLGGGGLLGGGK',
        'KRGWWWWGRKGGGGGGGGGGGGGK',
        'KRRRRRRRRKKGGGRRRRRRGGGK',
        'KRRWWWWWRK.KGGGGGGGGGGK.',
        '.KRRRRRRK...KGGGGGGGGK..',
        '.KBBKKBBK....KGGLLGGK...',
        '.KKK..KKK.....KGGGGK....',
        '...............KKKK.....',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 2. yuwo（魚我所欲也｜儒家系｜琥珀金、靛藍、深棕） ====================
  yuwo: {
    1: {
      name: '魚掌獸',
      palette: { K: '#1c1917', G: '#f59e0b', L: '#fde68a', B: '#1d4ed8', N: '#78350f', W: '#ffffff' },
      matrix: [
        '......KKKK......',
        '....KKGGGGKK....',
        '...KGGLLLLGGK...',
        '..KGGGGGGGGGGK..',
        '.KGGKWGGGGKGGGK.',
        '.KGGKKGGGGKKGGK.',
        'KBBBBGGGGGGKGGGK',
        'KBBBGGGGGGGGKNNK',
        'KBBBBGGGGGGKNNNK',
        '.KGGGGGLLGGKNNNK',
        '..KGGGGGGGGGKKK.',
        '...KNNK..KNNK...',
        '...KWWK..KWWK...',
        '....KK....KK....',
        '................',
        '................'
      ]
    },
    2: {
      name: '本心靈',
      palette: { K: '#18181b', B: '#1e3a8a', L: '#60a5fa', G: '#f59e0b', R: '#dc2626', W: '#fef9c3' },
      matrix: [
        '.....KKKKKK.....',
        '....KBBBBBBK....',
        '...KBBWWWWBBK...',
        '...KBKWBBWKBK...',
        '....KBBBBBBK....',
        '..KKKGGGGGGKKK..',
        '.KBBKGRRRRGGKBK.',
        '.KBBKGRRRRGGKBK.',
        '.KBBKGGWWGGGKBBK',
        '..KKKGGGGGGKKK..',
        '....KBBBBBBK....',
        '...KBBLBBLBBK...',
        '...KBBK..KBBK...',
        '...KGGK..KGGK...',
        '...KKK....KKK...',
        '................'
      ]
    },
    3: {
      name: '館主孟子・浩然義獅',
      palette: { K: '#1c1917', G: '#d97706', L: '#fde047', W: '#f8fafc', C: '#bae6fd', B: '#1e3a8a', N: '#78350f' },
      matrix: [
        '.....KKKKKK..KKKKKK.....',
        '....KWWWWWWKKGGGGGGK....',
        '...KWWCCCCWKGGLLLLGGK...',
        '..KWWCGGGGGGGGGGGGGGGK..',
        '..KWWKGGLLLLLLLLLLGGGK..',
        '..KWWKGLGGGGGGGGGGGLGK..',
        '...KKKGLGKWGGGGWKGLGGK..',
        '....KGGGLKKGGGGKKGLGGK..',
        '...KGGGGGGGGNNNGGGGGGGK.',
        '...KGGGGGGGNWWNGGGGGGGK.',
        '..KWWGGGGGGGNNNGGGGGGWWK',
        '..KWCGGGGGGGGGGGGGGGGCWK',
        '..KWWKBBBBBBBBBBBBBBKWWK',
        '...KKKBBGGBBBBBBGGBBKKK.',
        '....KBBBBBBBBBBBBBBBBK..',
        '....KGGGGGGGGGGGGGGGGK..',
        '...KGGGGGGK....KGGGGGGK.',
        '...KGGLLGGK....KGGLLGGK.',
        '...KGGGGGGK....KGGGGGGK.',
        '...KWWKWWK......KWWKWWK.',
        '...KKK.KKK......KKK.KKK.',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 3. xiaoyao（逍遙遊｜道家系｜青翠、雲白、玄紫） ====================
  xiaoyao: {
    1: {
      name: '大瓠靈',
      palette: { K: '#142620', G: '#10b981', L: '#6ee7b7', W: '#f8fafc', P: '#7c3aed', Y: '#fde047' },
      matrix: [
        '......KKKK......',
        '.....KGGGGK.....',
        '....KGLLLLGK....',
        '.....KGGGGK.....',
        '....KKGGGGKK....',
        '...KGGLLLLGGK...',
        '..KGGGGGGGGGGK..',
        '..KGGKWGGWKGGK..',
        '..KGGKKGGKKGGK..',
        '..KGGGGGGGGGGK..',
        '.KWGGGGGGGGGGWK.',
        'KWWWKPPPPPPKWWWK',
        '.KKWWKPPPPKWWKK.',
        '...KKKKKKKKKK...',
        '................',
        '................'
      ]
    },
    2: {
      name: '斄牛獸',
      palette: { K: '#1e1b2e', P: '#5b21b6', L: '#a78bfa', W: '#f8fafc', G: '#10b981', Y: '#fde047' },
      matrix: [
        '.KK..........KK.',
        'KYYK..KKKK..KYYK',
        '.KYYKKWWWWKKYYK.',
        '..KKWWWWWWWWKK..',
        '..KWWPPPPPPWWK..',
        '.KPPPPWWWWPPPPK.',
        '.KPPKWPPPPWKPPK.',
        '.KPPKKPPPPKKPPK.',
        '.KPPPPGGGGPPPPK.',
        '.KPPPPPPPPPPPPK.',
        '..KPPWWPPWWPPK..',
        '..KPPK.KK.KPPK..',
        '..KPPK....KPPK..',
        '..KKK......KKK..',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主莊子・無何有鯤鵬',
      palette: { K: '#1a162b', P: '#6d28d9', L: '#c4b5fd', G: '#0d9488', C: '#5eead4', W: '#f8fafc', Y: '#fde047' },
      matrix: [
        '.........KKKKKK.........',
        '........KYYYYYYK........',
        '.KK....KPPYYYYPPK....KK.',
        'KCCK..KPPPWWWWPPPK..KCCK',
        'KCCCKKPPPKWPPWKPPPKKCCCK',
        'KGGCCKPPPPPPPPPPPPKCCGGK',
        'KGGGCKPPCCPPPPCCPPKCGGGK',
        '.KGGCKPPPPPPPPPPPPKCGGK.',
        '.KGGCCKPPGGPPGGPPKCCGGK.',
        '..KGGCCKPPPPPPPPKCCGGK..',
        '..KWWGGCKPPCCPPKCGGWWK..',
        '...KWWGGKPPPPPPKGGWWK...',
        '....KKWWKPPCCPPKWWKK....',
        '......KKKPPPPPPKKK......',
        '.....KWWKPPCCPPKWWK.....',
        '....KWWWKPGGGGPKWWWK....',
        '...KWWCWWKPPPPKWWCWWK...',
        '....KKKKKPPCCPPKKKKK....',
        '........KPP..PPK........',
        '.......KYYK..KYYK.......',
        '.......KKK....KKK.......',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 4. quanxue（勸學｜儒家系｜靛青、冰藍、土金） ====================
  quanxue: {
    1: {
      name: '藍草芽',
      palette: { K: '#162030', G: '#22c55e', L: '#86efac', B: '#1d4ed8', C: '#60a5fa', W: '#ffffff' },
      matrix: [
        '.......KK..KK...',
        '......KGGKKGGK..',
        '.....KGLLKGLLGK.',
        '......KKLKLGKK..',
        '........KGGK....',
        '.....KKKKKKK....',
        '....KBBBBBBBK...',
        '...KBBCCBBBBBK..',
        '..KBBCCBBBBBBBK.',
        '..KBBBBBBBBBBBK.',
        '..KBBKWBBBWKBBK.',
        '..KBBKKBBBKKBBK.',
        '..KBCBBBBBBBCBK.',
        '...KBBBBBBBBBK..',
        '....KKK...KKK...',
        '................'
      ]
    },
    2: {
      name: '冰寒靈',
      palette: { K: '#142338', C: '#38bdf8', L: '#bae6fd', W: '#f0f9ff', B: '#1d4ed8' },
      matrix: [
        '.......KK.......',
        '......KCCK......',
        '...KK.KCCK.KK...',
        '..KCCKKWWKKCCK..',
        '...KCCKLLKCCK...',
        '....KCCCCCCK....',
        '...KCCWCCWCCK...',
        '..KCCCBBBBCCCK..',
        '.KCCBBBBBBBBCCK.',
        '.KCCBKWBBWKBCCK.',
        '.KCCBKWBBWKBCCK.',
        '..KCBBBBBBBBK...',
        '...KBBCCCCBBK...',
        '...K.KBBBBK.K...',
        '..K..KCCCCK..K..',
        '......KKKK......'
      ]
    },
    3: {
      name: '館主荀子・積土巨龍',
      palette: { K: '#161b26', C: '#38bdf8', B: '#1e4e79', Y: '#fde047', T: '#9c6644', O: '#d4a373', W: '#f8fafc', S: '#f4cba0' },
      matrix: [
        '............KK....KK....',
        '...........KYYK..KYYK...',
        '..........KCCCKKKCCCK...',
        '.........KCCCCCCCCCCCK..',
        '........KCCKYKCCCKYKCCK.',
        '........KCCCCCCCCCCCCCK.',
        '....KKKK.KCCWWKCKWWCCK..',
        '...KBBBBK.KBBBBBBBBBK...',
        '..KBBKKBBK.KTTTTTTTK....',
        '...KSSSSK.KTTOOOOTTTK...',
        '...KSKKSK.KTTTTTTTTTK...',
        '...KSSSSKKTTOOOOOOTTK...',
        '..KKWWWWKKTTBBBBBBTTK...',
        '.KBBBBBBBBKTTTTTTTTTK...',
        '.KBBYBBYBBKTTTOOOOTTTK..',
        '.KBBWWWWBBKTTTTTTTTTTK..',
        '.KBBBBBBBBKKBBBBBBBBK...',
        '..KBBBBBBK..KTTTTTTK....',
        '..KBBKKBBK...KK..KK.....',
        '..KKK..KKK..............',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 5. lianpo（廉頗藺相如列傳｜史傳系｜翠玉、玄鐵、赤紅） ====================
  lianpo: {
    1: {
      name: '和氏靈',
      palette: { K: '#14261c', J: '#10b981', L: '#6ee7b7', G: '#f59e0b', W: '#ffffff', R: '#dc2626' },
      matrix: [
        '....KKKKKKKK....',
        '...KJJJJJJJJK...',
        '..KJJLLGGLLJJK..',
        '.KJJLJJGGJJLJJK.',
        '.KJJJJKKKKJJJJK.',
        '.KJJJKRRRRKJJJK.',
        '.KJJJKWKKWKJJJK.',
        '.KJJJKRRRRKJJJK.',
        '.KJJJJKKKKJJJJK.',
        '.KJJJJJJGGJJJJK.',
        '..KJJLLJJGGJJK..',
        '...KJJJJJJJJK...',
        '....KKKKKKKK....',
        '.....K.KK.K.....',
        '................',
        '................'
      ]
    },
    2: {
      name: '澠池虎',
      palette: { K: '#1c1917', R: '#dc2626', O: '#f97316', M: '#475569', L: '#cbd5e1', W: '#ffffff' },
      matrix: [
        '...KK......KK...',
        '..KOOKKKKKKOOK..',
        '..KOOOKKKKOOOK..',
        '.KOOOROOOOOROOOK',
        '.KOOKWOOOOOWKOOK',
        '.KOOKKOOOOOKKOOK',
        '..KOOOWWWWOOOK..',
        '..KMMMMMMMMMMK..',
        '.KMMLLRRRRLLMMK.',
        '.KMMMMMMMMMMMMK.',
        '..KMMKMMMMKMMK..',
        '..KOOK.KK.KOOK..',
        '..KOOK....KOOK..',
        '..KKK......KKK..',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主藺相如・將相雙虎',
      palette: { K: '#18181b', W: '#f8fafc', L: '#cbd5e1', R: '#dc2626', O: '#f97316', J: '#10b981', G: '#f59e0b' },
      matrix: [
        '..KK....KK....KK....KK..',
        '.KWWKKKKWWK..KRRKKKKRRK.',
        '.KWWLKKLWWK..KRRGKKGRRK.',
        'KWWWWWWWWWWKKRRRRRRRRRRK',
        'KWWKWKKWKWWKKRRKWKKWKRRK',
        'KWWKKKKKKWWKKRRKKKKKKRRK',
        'KWWWWJJWWWWKKRRRROORRRRK',
        '.KWWJJJJWWK..KRRROORRRK.',
        '.KWWWWWWWWK..KRRRRRRRRK.',
        'KWWLLWWLLWWKKRROORROORRK',
        'KWWWWWWWWWWKKRRRRRRRRRRK',
        'KWWKWWWWKWWKKRRKRRRRKRRK',
        '.KKKWWWWKKKKKKKRRRRRKKK.',
        '...KWWWWK......KRRRRK...',
        '..KWWKKWWK....KRRKKRRK..',
        '..KWWK.KWWK..KRRK..KRRK.',
        '..KGGK.KGGK..KGGK..KGGK.',
        '..KKK...KKK..KKK....KKK.',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 6. chushi（出師表｜奏議系｜銀白、翠竹、深藍） ====================
  chushi: {
    1: {
      name: '草廬靈',
      palette: { K: '#1e293b', Y: '#d97706', L: '#fde68a', G: '#16a34a', B: '#1e3a8a', W: '#f8fafc' },
      matrix: [
        '......KKKK......',
        '....KKYYYYKK....',
        '..KKYYLLLLYYKK..',
        '.KYYYYYYYYYYYYK.',
        'KKKKKKKKKKKKKKKK',
        '..KWWWWWWWWWWK..',
        '..KWWKWBBWKWWK..',
        '..KWWKKBBKKWWK..',
        '..KBBBBBBBBBBK..',
        '.KGGKBBBBBBKGGK.',
        '.KWWKBBBBBBKWWK.',
        '..KKKBBBBBBKKK..',
        '....KBBKKBBK....',
        '....KKK..KKK....',
        '................',
        '................'
      ]
    },
    2: {
      name: '羽扇雀',
      palette: { K: '#172554', W: '#f8fafc', C: '#93c5fd', B: '#1d4ed8', G: '#22c55e', Y: '#facc15' },
      matrix: [
        '.KK...KKKK...KK.',
        'KWWK.KBBBBK.KWWK',
        'KWWCKBBCCBBCKWWK',
        'KWWWKBBKWBBKWWWK',
        '.KWWKBBYYBBKWWK.',
        '.KWWCKBBBBKCWWK.',
        '..KWWKBBBBKWWK..',
        '..KWWCKBBKCWWK..',
        '...KKWKBBKWKK...',
        '....KBBGGBBK....',
        '.....KBBBBK.....',
        '....KYYKKYYK....',
        '....KK....KK....',
        '................',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主諸葛亮・北伐臥龍',
      palette: { K: '#0f172a', W: '#f8fafc', C: '#93c5fd', B: '#1e3a8a', G: '#10b981', Y: '#fde047', S: '#f3c699' },
      matrix: [
        '.......KKKKKKKKKK.......',
        '.....KKWWCCWWCCWWKK.....',
        '....KWWKBBBBBBBBKWWK....',
        '...KWWKBBYYYYYYBBKWWK...',
        '..KWWKBBYWWKKWWYBBKWWK..',
        '..KWWKBBYKWBBWKYBBKWWK..',
        '..KWWKBBYWWKKWWYBBKWWK..',
        '...KWWKBBYYYYYYBBKWWK...',
        '....KKKBBBBBBBBBBKKK....',
        '...KCCKBBBBBBBBBBKCCK...',
        '..KCCCKBBWWGGWWBBKCCCK..',
        '..KWWCKBBBBBBBBBBKCWWK..',
        '.KWWWWKBBCCWWCCBBKWWWWK.',
        '.KWWWWKBBBBBBBBBBKWWWWK.',
        '..KWWWKBBWWGGWWBBKWWWK..',
        '...KKKKBBBBBBBBBBKKKK...',
        '.....KBBBBBBBBBBBBK.....',
        '....KBBCCBB..BBCCBBK....',
        '....KBBBBK....KBBBBK....',
        '....KWWWK......KWWWK....',
        '....KKKK........KKKK....',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 7. shishuo（師說｜論說系｜墨黑、宣白、硃砂紅） ====================
  shishuo: {
    1: {
      name: '句讀靈',
      palette: { K: '#111827', W: '#f8fafc', R: '#dc2626', L: '#fca5a5', G: '#94a3b8' },
      matrix: [
        '........KKK.....',
        '.......KGGGK....',
        '......KGGK......',
        '....KKKKK.......',
        '...KRRRRRK......',
        '..KRRLLRRRK.....',
        '.KRRRRRRRRRK....',
        '.KRRKWRRWKRRK...',
        '.KRRKKRRKKRRK...',
        '.KRRRRRRRRRK....',
        '..KRRRRRRRK.....',
        '...KRRKRRK......',
        '..KWWK.KWWK.....',
        '..KKK...KKK.....',
        '................',
        '................'
      ]
    },
    2: {
      name: '古道狐',
      palette: { K: '#111827', W: '#f8fafc', R: '#b91c1c', G: '#374151', Y: '#d97706' },
      matrix: [
        '..KK......KK....',
        '.KWWK....KWWK...',
        '.KWRWK..KWRWK...',
        '.KWWWWKKWWWWK...',
        '..KWWWWWWWWK....',
        '..KWKWWWWKWK....',
        '..KWWWRRWWWK....',
        '...KWWWWWWK..KK.',
        '..KYYWWWWYYKKGGK',
        '..KYYWWWWYYKGGGK',
        '..KWWWWWWWWKGGK.',
        '...KWWWWWWKKK...',
        '...KWWKKWWK.....',
        '...KGGK.KGGK....',
        '...KKK...KKK....',
        '................'
      ]
    },
    3: {
      name: '館主韓愈・傳道文麟',
      palette: { K: '#111827', W: '#f8fafc', G: '#4b5563', R: '#dc2626', Y: '#f59e0b', L: '#fde047' },
      matrix: [
        '.......KK......KK.......',
        '......KYYK....KYYK......',
        '.....KYYLLKKKKLLYYK.....',
        '....KWWWWWYYYYWWWWWK....',
        '...KWWGGWWWWWWWWGGWWK...',
        '...KWWKWWRRWWWRRWWKWWK..',
        '...KWWKKWWWWWWWWKKWWK...',
        '....KWWWWWRRRRWWWWWK....',
        '..KKKWWGGWWWWWWGGWWKKK..',
        '.KRRKWWYYYYYYYYYYWWKRRK.',
        '.KRRKWWWWGGWWGGWWWWKRRK.',
        '..KKKWWGGWWWWWWGGWWKKK..',
        '....KWWWWYYYYYYWWWWK....',
        '...KWWGGWWWWWWWWGGWWK...',
        '...KWWWWWWWWWWWWWWWWK...',
        '...KWWKKWWKKKKWWKKWWK...',
        '...KWWK.KWWKKWWK.KWWK...',
        '...KRRK.KRRKKRRK.KRRK...',
        '...KYYK.KYYKKYYK.KYYK...',
        '...KKK...KK..KK...KKK...',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  }
};
