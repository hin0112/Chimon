// js/sprite_data_2.js — 單元八至單元十三（18 隻原創像素文靈點陣與色盤）
// Lv.1 / Lv.2 = 16x16 矩陣；Lv.3 BOSS = 24x24 矩陣

export const SPRITE_DATA_PART2 = {
  // ==================== 8. xishan（始得西山宴遊記｜山水系｜松綠、青灰、雲白） ====================
  xishan: {
    1: {
      name: '染溪靈',
      palette: { K: '#132a24', C: '#14b8a6', L: '#99f6e4', W: '#f0fdfa', B: '#0f766e' },
      matrix: [
        '.......KK.......',
        '......KCCK......',
        '.....KCLLCK.....',
        '....KCCLLCCK....',
        '...KCCCCCCCCK...',
        '..KCCWWCCCCCCK..',
        '..KCCCCCCCCCCK..',
        '..KCCKWCCWKCCK..',
        '..KCCKKCCKKCCK..',
        '..KCCCCCCCCCCK..',
        '..KBBCCWWCCBBK..',
        '...KBBBBBBBBK...',
        '....KKKKKKKK....',
        '..KKCCKKKKCCKK..',
        '................',
        '................'
      ]
    },
    2: {
      name: '培塿怪',
      palette: { K: '#1f2937', G: '#15803d', L: '#4ade80', S: '#6b7280', M: '#9ca3af', W: '#ffffff' },
      matrix: [
        '......KKKK......',
        '.....KGGGGK.....',
        '....KGLLLLGK....',
        '...KKSSSSSSKK...',
        '..KGGSSSSSSGGK..',
        '.KGGSMMMMMMSSGK.',
        '.KSSSMMMMMMSSSK.',
        'KSSSKWSSSSWKSSSK',
        'KSSSKKSSSSKKSSSK',
        'KSSSSSSSSSSSSSSK',
        'KSSMMSSSSSSMMSSK',
        'KSSSSSSSSSSSSSSK',
        '.KKKKKKKKKKKKKK.',
        '................',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主柳宗元・顥氣蒼鷹',
      palette: { K: '#111827', S: '#475569', L: '#94a3b8', W: '#f8fafc', G: '#15803d', Y: '#facc15', C: '#5eead4' },
      matrix: [
        '..........KKKK..........',
        '.........KSSSSK.........',
        '.KK.....KSLLSSSK.....KK.',
        'KSSK...KSSKWWSSSK...KSSK',
        'KSSSK..KSSKYYSSSK..KSSSK',
        'KSSLSKKSSSSYYSSSSKKSLSSK',
        'KSSSSLSKSSSSSSSSKSLSSSSK',
        '.KSSSSSKSSWWWWWSSKSSSSK.',
        '.KSSLLSKSSSSSSSSKSLLSSK.',
        '..KSSSSKSSLLLLSSKSSSSK..',
        '...KSSSKSSSSSSSSKSSSK...',
        '....KKK.KSSSSSSK.KKK....',
        '.......KSSWWWWSSK.......',
        '......KSSKGGGGKSSK......',
        '.....KWWKGGGGGGKWWK.....',
        '...KKWWWKGGGGGGKWWWKK...',
        '..KWWWWWKGGCCGGKWWWWWK..',
        '.KWWCWWWWKGGGGKWWWWCWWK.',
        '..KKKKKKKKKKKKKKKKKKKK..',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 9. yueyang（岳陽樓記｜山水系｜湖碧、金黃、夕橘） ====================
  yueyang: {
    1: {
      name: '錦鱗靈',
      palette: { K: '#1e293b', O: '#f97316', Y: '#facc15', R: '#dc2626', C: '#14b8a6', W: '#ffffff' },
      matrix: [
        '......KKKK......',
        '....KKOOOOKK....',
        '...KOOYYYYOOK...',
        '..KOOYOOOOYOOK..',
        '.KOOKWOOOORROOK.',
        '.KOOKKOOOORROOK.',
        'KCCCOOOOOOOYOOOK',
        'KCCCOOYOOYOOOOOK',
        'KCCCOOOOOOOYOOOK',
        '.KOOOOYYYYOOOOK.',
        '..KKOOOOOOOOOK..',
        '....KKKKKKKK....',
        '....KCC..CCK....',
        '................',
        '................',
        '................'
      ]
    },
    2: {
      name: '洞庭蛟',
      palette: { K: '#0f2922', C: '#0d9488', L: '#5eead4', Y: '#fde047', W: '#f0fdfa', B: '#115e59' },
      matrix: [
        '....KK....KK....',
        '...KYYK..KYYK...',
        '...KCCCKKCCCK...',
        '..KCCLLCCLLCCK..',
        '..KCCKWCCWKCCK..',
        '..KCCCCCCCCCCK..',
        '...KCCWWWWCCK...',
        '....KCCCCCCK....',
        '..KKCCLLLLCCKK..',
        '.KWWCCCCCCCCWWK.',
        'KWWBCCCCCCCCBWWK',
        '.KBBCCLLLLCCBBK.',
        '..KKBBBBBBBBKK..',
        '....KKKKKKKK....',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主范仲淹・先憂金鳳',
      palette: { K: '#1c1917', Y: '#f59e0b', L: '#fef08a', O: '#ea580c', R: '#b91c1c', C: '#0d9488', W: '#fffbeb' },
      matrix: [
        '.........KK..KK.........',
        '........KYYKKYYK........',
        '.KK....KYYLLLLYYK....KK.',
        'KYYK..KYYKWWYYKYYK..KYYK',
        'KYYLKKYYYOOOOOOYYYKKLYYK',
        'KOOYLKYYYYYYYYYYYYKLYOOK',
        'KROOYKYYLLYYYYLLYYKYOORK',
        '.KROOKYYYYOOOOYYYYKOORK.',
        '..KROOKYYYYYYYYYYKOORK..',
        '...KYYKYYLLLLLLYYKYYK...',
        '....KKKYYYYYYYYYYKKK....',
        '.......KYYOOOOYYK.......',
        '......KRRRRRRRRRRK......',
        '....KKRRRRRRRRRRRRKK....',
        '...KRRYYYYYYYYYYYYRRK...',
        '....KKKRRWWKKWWRRKKK....',
        '.....KRRWWRRRRWWWRK.....',
        '...KKCCCCCCCCCCCCCCKK...',
        '..KCCWWCCCCCCCCCCWWCCK..',
        '...KKKKKKKKKKKKKKKKKK...',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 10. liuguo（六國論｜論說系｜熾橘、焦炭灰、赤金） ====================
  liuguo: {
    1: {
      name: '抱薪靈',
      palette: { K: '#1c1917', O: '#f97316', Y: '#fde047', R: '#dc2626', N: '#78350f', W: '#ffffff' },
      matrix: [
        '.......KK.......',
        '......KYYK......',
        '.....KYYOYK.....',
        '....KOOOOOOK....',
        '...KOORRRROOK...',
        '..KOOKWOOOWKOOK.',
        '..KOOKKOOOKKOOK.',
        '..KOOOOOOOOOOOK.',
        '.KNNNNKOOOKNNNNK',
        '.KNNNNKOOOKNNNNK',
        '..KKKKKKKKKKKKK.',
        '...KRRK...KRRK..',
        '...KKK.....KKK..',
        '................',
        '................',
        '................'
      ]
    },
    2: {
      name: '破秦狼',
      palette: { K: '#18181b', G: '#4b5563', L: '#9ca3af', R: '#dc2626', O: '#f97316', Y: '#fde047' },
      matrix: [
        '..KK........KK..',
        '.KGGK......KGGK.',
        '.KGGLKKKKKKLGGK.',
        '.KGGGGGGGGGGGGK.',
        '.KGGKYGGGGYKGGK.',
        '.KGGKRGGGGRKGGK.',
        '..KGGGGGGGGGGK..',
        '.KRRKGGGGGGKOOK.',
        'KRRRKGGGGGGKOOOK',
        '.KKKGGGGGGGGKKK.',
        '...KGGLLLLGGK...',
        '...KGGK..KGGK...',
        '...KGGK..KGGK...',
        '...KKK....KKK...',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主蘇洵・六國策龍',
      palette: { K: '#18181b', R: '#b91c1c', O: '#f97316', Y: '#facc15', G: '#374151', L: '#fde68a', C: '#b45309' },
      matrix: [
        '......KK........KK......',
        '.....KYYK......KYYK.....',
        '....KRRRRKKKKKKRRRRK....',
        '...KRRROORRRRRROORRRK...',
        '..KRRKYKRRRRRRRRKYKRRK..',
        '..KRRRRRRRRRRRRRRRRRRK..',
        '...KRRLLRRRRRRRRLLRRK...',
        '.KK.KRRRRRRRRRRRRRRK.KK.',
        'KCCK.KRRROOOOOORRRK.KCCK',
        'KYYK..KRRRRRRRRRRK..KYYK',
        '.KK..KGGGGRRRRGGGGK..KK.',
        '....KGGCCRRRRRRCCGGK....',
        '.KK.KRRRRROOOORRRRRK.KK.',
        'KCCKKRRRRRRRRRRRRRRKKCCK',
        'KYYK.KRRROOOOOORRRK.KYYK',
        '.KK...KRRRRRRRRRRK...KK.',
        '......KGGGGRRGGGGK......',
        '.....KRRCCK..KCCRRK.....',
        '.....KRRRRK..KRRRRK.....',
        '.....KYYKK....KKYYK.....',
        '.....KKK........KKK.....',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 11. shisanshou（詩三首｜唐詩系｜月銀、松青、暮紫） ====================
  shisanshou: {
    1: {
      name: '秋暝鹿',
      palette: { K: '#1e1b4b', Y: '#fef08a', G: '#15803d', N: '#b45309', L: '#fcd34d', W: '#ffffff' },
      matrix: [
        '.KK..KKKK..KK...',
        'KGGKKYYYYKKGGK..',
        '.KGGKYYYYKGGK...',
        '..KKK.KK.KKK....',
        '....KNNNNNNK....',
        '...KNNLLLLNNK...',
        '...KNKWNNWKNK...',
        '...KNKKNNKKNK...',
        '....KNNNNNNK....',
        '...KNNWWWWNNK...',
        '...KNNNNNNNNK...',
        '...KNNK..KNNK...',
        '...KNNK..KNNK...',
        '...KKK....KKK...',
        '................',
        '................'
      ]
    },
    2: {
      name: '邀月仙',
      palette: { K: '#1e1b4b', W: '#f8fafc', P: '#7c3aed', L: '#ddd6fe', Y: '#fde047', C: '#94a3b8' },
      matrix: [
        '.....KKKK.......',
        '....KWWWWK..KK..',
        '...KWWLLWWKKYYK.',
        '...KWKWWKWKYYK..',
        '....KWWWWKKYYK..',
        '..KKKPPPPKKK....',
        '.KWWKPPPPLWWK...',
        '.KWWKPPPPKWWK...',
        '.KCCKPPPPKWWK...',
        '..KKKPPPPLKK....',
        '....KWWWWK......',
        '...KWWPPWWK.....',
        '...KWWLLWWK.....',
        '....KKKKKK......',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主詩聖杜甫・登樓鳳凰',
      palette: { K: '#1e1b4b', P: '#6d28d9', L: '#c4b5fd', Y: '#facc15', G: '#15803d', W: '#f8fafc', R: '#be123c' },
      matrix: [
        '.........KK..KK.........',
        '........KYYKKYYK........',
        '.KK....KPPYYYYPPK....KK.',
        'KPPK..KPPKWWPPKPPK..KPPK',
        'KPPLKKPPPLLLLLLPPPKKLPPK',
        'KYYPLKPPPPPPPPPPPPKLPYYK',
        'KPPPYKPPLLPPPPLLPPKYPPPK',
        '.KPPPKPPPPYYYYPPPPKPPPK.',
        '..KPPKPPPPPPPPPPPPKPPK..',
        '...KKKPPPLLLLLLPPPKKK...',
        '......KPPPPPPPPPPK......',
        '.....KRRRRRRRRRRRRK.....',
        '...KKRRRRRRRRRRRRRRKK...',
        '..KRRYYYYYYYYYYYYYYRRK..',
        '...KKKRRWWKKKKWWRRKKK...',
        '....KRRWWWRRRRWWWRRK....',
        '..KKGGGGGGGGGGGGGGGGKK..',
        '.KGGWWGGGGGGGGGGGGWWGGK.',
        '..KKKKKKKKKKKKKKKKKKKK..',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 12. cisanshou（詞三首｜宋詞系｜浪青、菊黃、燈火金） ====================
  cisanshou: {
    1: {
      name: '赤壁浪',
      palette: { K: '#0f172a', C: '#0284c7', L: '#7dd3fc', W: '#f8fafc', B: '#0369a1' },
      matrix: [
        '......KKKKKK....',
        '....KKWWWWWWK...',
        '...KWWLLLLWWWK..',
        '..KWWCCCCCCWWK..',
        '.KWWCCCCCCCCK...',
        '.KCCCKWCCWKCCK..',
        '.KCCCKKCCKKCCK..',
        'KCCCCCCCCCCCCCK.',
        'KCCWWCCCCCCWWCCK',
        'KBBBBCCCCCCBBBBK',
        '.KBBBBWWWWBBBBK.',
        '..KKKKKKKKKKKK..',
        '................',
        '................',
        '................',
        '................'
      ]
    },
    2: {
      name: '黃花蝶',
      palette: { K: '#292524', Y: '#eab308', L: '#fef08a', O: '#d97706', C: '#38bdf8', W: '#ffffff' },
      matrix: [
        '.KKKK......KKKK.',
        'KYYYYK....KYYYYK',
        'KYYLLYK..KYLLYYK',
        'KYYYYYKKKKYYYYYK',
        'KYYOYYKWKWYYOYYK',
        '.KYYYYKKKKYYYYK.',
        '..KKYYKYYKYYKK..',
        '.KYYYYKYYKYYYYK.',
        '.KYYOOKYYKOOYYK.',
        '..KKKK.KK.KKKK..',
        '....C......C....',
        '..C..........C..',
        '.......C........',
        '................',
        '................',
        '................'
      ]
    },
    3: {
      name: '館主稼軒・燈火闌珊靈',
      palette: { K: '#1e1b2e', Y: '#facc15', L: '#fef9c3', O: '#ea580c', R: '#be123c', P: '#4c1d95', W: '#f8fafc' },
      matrix: [
        '....Y......KK......Y....',
        '..........KPPK..........',
        '..Y......KPPPPK......Y..',
        '........KPPWWPPK........',
        '.......KPPKWWKPPK.......',
        '........KPPPPPPK........',
        '......KKKPPPPPPKKK......',
        '.....KPPKRRRRRRKPPK.....',
        '....KPPKRRYYYYRRKPPK....',
        '....KPPKRYYLLYYRKPPK....',
        '..Y.KPPKRYLLLLRYKPPK.Y..',
        '....KPPKRYYLLYYRKPPK....',
        '....KPPKRRYYYYRRKPPK....',
        '.....KPPKROOOORKPPK.....',
        '......KKKRRRRRRKKK......',
        '.......KPPPYYPPPK.......',
        '......KPPPYPPYPPPK......',
        '.....KPPPPPPPPPPPPK.....',
        '..Y...KKKKKKKKKKKK...Y..',
        '..........KYYK..........',
        '..........KKKK..........',
        '........................',
        '........................',
        '........................'
      ]
    }
  },

  // ==================== 13. hidden_cross（跨篇章題目｜傳說系｜暗紫、聖金、星白） ====================
  hidden_cross: {
    1: {
      name: '古文幻影',
      palette: { K: '#1e1035', P: '#7c3aed', L: '#c4b5fd', Y: '#facc15', W: '#ffffff' },
      matrix: [
        '..Y...KKKK...Y..',
        '....KKPPPPKK....',
        '...KPPLLLLPPK...',
        '..KPPPPPPPPPPK..',
        '..KPPKYPPYKPPK..',
        '..KPPKWPPWKPPK..',
        '..KPPPPPPPPPPK..',
        '.Y.KPPYYYYPPK.Y.',
        '...KPPPPPPPPK...',
        '...KPPKPPKPPK...',
        '...KPK.KK.KPK...',
        '....K......K....',
        '..Y..........Y..',
        '................',
        '................',
        '................'
      ]
    },
    2: {
      name: '跨篇守衛',
      palette: { K: '#170d2e', P: '#5b21b6', L: '#a78bfa', Y: '#f59e0b', G: '#fde047', W: '#f8fafc' },
      matrix: [
        '.....KKKKKK.....',
        '....KYYYYYYK....',
        '...KYPPPPPPYK...',
        '...KYPKWWKPYK...',
        '....KPPPPPPK....',
        '.KKKKYYYYYYKKKK.',
        'KPPKYGWWWWGYKPPK',
        'KPPKYGWPPWGYKPPK',
        'KPPKYGWWWWGYKPPK',
        '.KKKKYYYYYYKKKK.',
        '....KPPPPPPK....',
        '...KPPK..KPPK...',
        '...KYYK..KYYK...',
        '...KKK....KKK...',
        '................',
        '................'
      ]
    },
    3: {
      name: '隱藏冠軍・文言宗師',
      palette: { K: '#120824', P: '#6d28d9', L: '#c4b5fd', Y: '#f59e0b', G: '#fef08a', W: '#ffffff', C: '#38bdf8' },
      matrix: [
        '..G.....KKKKKKKK.....G..',
        '.KYYK..KPPPPPPPPK..KYYK.',
        'KYYGGKKPPGGGGGGPPKKGGYYK',
        'KGGYYKPPGWWWWWWGPPKYYGGK',
        '.KYYKPPGWKCCCCKWGPPKYYK.',
        '.KGGKPPGWKWWWWKWGPPKGGK.',
        'KYYGKKPPGGGGGGGGPPKKGYYK',
        'KGGYYKPPPPPPPPPPPPKYYGGK',
        '.KYYKKPPYYWWWWYYPPKKYYK.',
        '..KK.KPPYWWCCWWYPPK.KK..',
        '.KYYKKPPYWWCCWWYPPKKYYK.',
        'KGGYYKPPYYWWWWYYPPKYYGGK',
        'KYYGGKPPPPPPPPPPPPKGGYYK',
        '.KYYKKPPGGGGGGGGPPKKYYK.',
        '..KK..KPPPPPPPPPPK..KK..',
        '.....KPPYYPPPPYYPPK.....',
        '....KPPYGGPPPPGGYPPK....',
        '....KPPPPPPPPPPPPPPK....',
        '..G..KKKKPP..PPKKKK..G..',
        '........KYY..YYK........',
        '........KKK..KKK........',
        '........................',
        '........................',
        '........................'
      ]
    }
  }
};
