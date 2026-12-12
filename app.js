// app.js — 中文小精寶：DSE 十二道館＋隱藏冠軍道館（39 隻像素山海小精靈＋九大屬性相剋特效引擎）

import { audio } from './audio.js?v=4';
import {
  SpriteEngine,
  renderEnemyToCanvas,
  renderPlayerToCanvas,
  renderCompanionToCanvas,
  getSpiritGourdSprite,
  getBadgeSprite
} from './js/sprites.js?v=27';
import {
  ELEMENT_LIST,
  getTypeEffectiveness,
  playElementVfx
} from './js/vfx.js?v=3';
import { exportMistakesAsTxt, exportMistakesAsPng } from './export.js?v=3';
import { POKEDEX_NOTES } from './js/pokedex_notes.js?v=5';
import { SHANHAI_LORE } from './js/shanhai_lore.js?v=27';
import {
  GOOGLE_CLIENT_ID,
  ALLOWED_EMAIL_DOMAIN,
  loadGoogleAuth,
  saveGoogleAuth,
  clearGoogleAuth,
  hasValidGoogleAuth,
  verifyGoogleCredential,
  loadStudentProfile,
  saveStudentProfile,
  hasStudentProfile,
  fetchLeaderboard,
  syncScoreToLeaderboard
} from './sync.js?v=26';
import {
  validateStudentName,
  validateStudentProfile,
  populateClassSelect,
  populateStudentNoSelect
} from './nameFilter.js?v=24';

const PROGRESS_STORAGE_KEY = 'chinesemon_progress_v2';
const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const UNIT_NUM_ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三'];
const BASE_UNLOCKED_ELEMENTS = ['儒家系', '山水系'];

const TITLE_SHOWCASE_LIST = [
  { gymId: 'hidden_cross', stage: 3, label: '#39 燭陰（燭龍）' },
  { gymId: 'lunren', stage: 3, label: '#03 鳳凰' },
  { gymId: 'yuwo', stage: 3, label: '#06 九尾狐' },
  { gymId: 'xiaoyao', stage: 3, label: '#09 帝江' },
  { gymId: 'quanxue', stage: 3, label: '#12 應龍' },
  { gymId: 'lianpo', stage: 3, label: '#15 比翼鳥' },
  { gymId: 'cisanshou', stage: 3, label: '#36 夔' }
];

const ELEMENT_ATTACKS = {
  儒家系: ['克己復禮', '仁義兼修', '聖賢正氣'],
  道家系: ['北冥扶搖', '逍遙御風', '鯤鵬展翅'],
  史傳系: ['完璧歸趙', '澠池擊缶', '負荊請罪'],
  奏議系: ['鞠躬盡瘁', '隆中對策', '出師北伐'],
  論說系: ['傳道授業', '破立兼論', '名篇雄辯'],
  山水系: ['西山清霧', '洞庭驚濤', '心凝形釋'],
  唐詩系: ['空山秋雨', '舉杯邀月', '登樓浩氣'],
  宋詞系: ['赤壁驚濤', '尋尋覓覓', '燈火闌珊'],
  傳說系: ['古文幻影', '跨篇連擊', '十二範文奧義']
};

// 全域狀態
let worldData = null;
let mainGyms = [];
let hiddenGym = null;
let allGyms = [];
let progress = loadProgress();
let activeReport = null;
let pendingUnlockCelebration = false;
let teacherPreviewMode = false;
let secretTapCount = 0;
let secretTapTimer = null;
let titleShowcaseTimer = null;
let titleShowcaseIndex = 0;
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  gym: null,
  mode: 'challenge',
  sectionLabel: null,
  activeElement: '儒家系',
  potions: 0,
  masteryStars: 0,
  stageEarlyKoAwarded: false,
  runStages: [],
  stageIndex: 0,
  questionIndexInStage: 0,
  globalQuestionIndex: 0,
  totalQuestions: 0,
  playerHp: 100,
  maxPlayerHp: 100,
  enemyHp: 100,
  stageCorrectCount: 0,
  combo: 0,
  correctCount: 0,
  answeredCount: 0,
  mistakes: [],
  locked: false
};

// DOM 節點快取
const el = {
  // 頂部工具列
  btnBackHome: document.getElementById('btn-back-home'),
  topScreenLabel: document.getElementById('top-screen-label'),
  btnBgm: document.getElementById('btn-bgm'),
  bgmIcon: document.getElementById('bgm-icon'),
  bgmText: document.getElementById('bgm-text'),
  btnMute: document.getElementById('btn-mute'),
  muteIcon: document.getElementById('mute-icon'),
  muteText: document.getElementById('mute-text'),

  // 七個畫面
  screens: {
    title: document.getElementById('screen-title'),
    home: document.getElementById('screen-home'),
    battle: document.getElementById('screen-battle'),
    capture: document.getElementById('screen-capture'),
    pokedex: document.getElementById('screen-pokedex'),
    defeat: document.getElementById('screen-defeat'),
    review: document.getElementById('screen-review')
  },

  // 開始頁
  titleSpiritCanvas: document.getElementById('title-spirit-canvas'),
  titleSpiritLabel: document.getElementById('title-spirit-label'),
  titleGoogleGate: document.getElementById('title-google-gate'),
  googleSigninBtnWrap: document.getElementById('google-signin-btn-wrap'),
  googleConfigHint: document.getElementById('google-config-hint'),
  titleGoogleError: document.getElementById('title-google-error'),
  titleGoogleBadge: document.getElementById('title-google-badge'),
  titleGoogleEmail: document.getElementById('title-google-email'),
  btnGoogleSignout: document.getElementById('btn-google-signout'),
  titleLoginCard: document.getElementById('title-login-card'),
  titleInpClass: document.getElementById('title-inp-class'),
  titleInpNo: document.getElementById('title-inp-no'),
  titleInpName: document.getElementById('title-inp-name'),
  titleLoginError: document.getElementById('title-login-error'),
  btnTitleLoginSubmit: document.getElementById('btn-title-login-submit'),
  titleWelcomeBar: document.getElementById('title-welcome-bar'),
  titleWelcomeText: document.getElementById('title-welcome-text'),
  btnTitleSwitchUser: document.getElementById('btn-title-switch-user'),
  titleMenu: document.getElementById('title-menu'),
  btnStartGame: document.getElementById('btn-start-game'),
  btnTitlePokedex: document.getElementById('btn-title-pokedex'),
  btnTitleOptions: document.getElementById('btn-title-options'),
  titleOptionsState: document.getElementById('title-options-state'),

  // 主頁大地圖
  homePlayerSprite: document.getElementById('home-player-sprite'),
  homeEnemySprite: document.getElementById('home-enemy-sprite'),
  homeBadgeIcon: document.getElementById('home-badge-icon'),
  homeBadgeCount: document.getElementById('home-badge-count'),
  homeTotalCorrect: document.getElementById('home-total-correct'),
  homeBestAccuracy: document.getElementById('home-best-accuracy'),
  homeBankInfo: document.getElementById('home-bank-info'),
  btnOpenLeaderboard: document.getElementById('btn-open-leaderboard'),
  btnOpenPokedex: document.getElementById('btn-open-pokedex'),
  btnOpenLastReport: document.getElementById('btn-open-last-report'),
  btnResetProgress: document.getElementById('btn-reset-progress'),
  gymMapGrid: document.getElementById('gym-map-grid'),
  hiddenStatusHint: document.getElementById('hidden-status-hint'),
  hiddenGymSlot: document.getElementById('hidden-gym-slot'),
  hiddenGym14TopWrap: document.getElementById('hidden-gym-14-top-wrap'),
  hiddenGym14TopSlot: document.getElementById('hidden-gym-14-top-slot'),
  hiddenGym14BottomWrap: document.getElementById('hidden-gym-14-bottom-wrap'),
  hidden14StatusHint: document.getElementById('hidden-14-status-hint'),
  hiddenGym14Slot: document.getElementById('hidden-gym-14-slot'),

  // 戰鬥畫面
  battleArena: document.getElementById('battle-arena'),
  vfxCanvas: document.getElementById('vfx-canvas'),
  attackFlash: document.getElementById('attack-flash'),
  enemyName: document.getElementById('enemy-name'),
  enemyLevel: document.getElementById('enemy-level'),
  enemyElement: document.getElementById('enemy-element'),
  stageIndicator: document.getElementById('stage-indicator'),
  bossAceBadge: document.getElementById('boss-ace-badge'),
  masteryStarsChip: document.getElementById('mastery-stars-chip'),
  enemyHpBar: document.getElementById('enemy-hp-bar'),
  enemySpriteBox: document.getElementById('enemy-sprite-box'),
  enemyCanvas: document.getElementById('enemy-canvas'),
  playerSpriteBox: document.getElementById('player-sprite-box'),
  playerCanvas: document.getElementById('player-canvas'),
  companionCanvas: document.getElementById('companion-canvas'),
  playerHpBar: document.getElementById('player-hp-bar'),
  playerHpText: document.getElementById('player-hp-text'),
  comboBadge: document.getElementById('combo-badge'),
  battleTimerBadge: document.getElementById('battle-timer-badge'),
  btnSwitchElement: document.getElementById('btn-switch-element'),
  playerElementBadge: document.getElementById('player-element-badge'),
  elementMatchupPill: document.getElementById('element-matchup-pill'),
  elementPickerStrip: document.getElementById('element-picker-strip'),
  questionProgress: document.getElementById('question-progress'),
  healActionRow: document.getElementById('heal-action-row'),
  btnUsePotion: document.getElementById('btn-use-potion'),
  potionCount: document.getElementById('potion-count'),
  deathPotionBadge: document.getElementById('death-potion-badge'),
  deathPotionCount: document.getElementById('death-potion-count'),
  dialogBox: document.getElementById('dialog-box'),
  questionTag: document.getElementById('question-tag'),
  typewriterHint: document.getElementById('typewriter-hint'),
  dialogText: document.getElementById('dialog-text'),
  optionsGrid: document.getElementById('options-grid'),
  optionBtns: [
    document.getElementById('opt-0'),
    document.getElementById('opt-1'),
    document.getElementById('opt-2'),
    document.getElementById('opt-3')
  ],
  correctFeedbackPanel: document.getElementById('correct-feedback-panel'),
  feedbackSuperLabel: document.getElementById('feedback-super-label'),
  correctComboNote: document.getElementById('correct-combo-note'),
  correctExplanation: document.getElementById('correct-explanation'),
  btnCorrectContinue: document.getElementById('btn-correct-continue'),

  // 收服與徽章畫面
  captureTitle: document.getElementById('capture-title'),
  captureVortex: document.getElementById('capture-vortex'),
  captureTargetSprite: document.getElementById('capture-target-sprite'),
  captureBossCanvas: document.getElementById('capture-boss-canvas'),
  captureBallWrap: document.getElementById('capture-ball-wrap'),
  captureStars: document.getElementById('capture-stars'),
  captureMessage: document.getElementById('capture-message'),
  btnThrowBall: document.getElementById('btn-throw-ball'),
  badgeAwardPanel: document.getElementById('badge-award-panel'),
  awardBadgeSprite: document.getElementById('award-badge-sprite'),
  awardBadgeName: document.getElementById('award-badge-name'),
  awardAccuracySummary: document.getElementById('award-accuracy-summary'),
  captureSyncBox: document.getElementById('capture-sync-box'),
  captureSyncMsg: document.getElementById('capture-sync-msg'),
  btnCaptureLeaderboard: document.getElementById('btn-capture-leaderboard'),
  btnCaptureReview: document.getElementById('btn-capture-review'),
  btnCapturePokedex: document.getElementById('btn-capture-pokedex'),
  btnCaptureHome: document.getElementById('btn-capture-home'),

  // 圖鑑畫面
  pokedexSecretTitle: document.getElementById('pokedex-secret-title'),
  pokedexCountPill: document.getElementById('pokedex-count-pill'),
  btnToggleShiny: document.getElementById('btn-toggle-shiny'),
  teacherVfxLab: document.getElementById('teacher-vfx-lab'),
  btnExitTeacher: document.getElementById('btn-exit-teacher'),
  teacherVfxButtons: document.getElementById('teacher-vfx-buttons'),
  pokedexVfxCanvas: document.getElementById('pokedex-vfx-canvas'),
  teacherVfxLabel: document.getElementById('teacher-vfx-label'),
  pokedexList: document.getElementById('pokedex-list'),

  // 敗北畫面
  mistakeList: document.getElementById('mistake-list'),
  btnDefeatReview: document.getElementById('btn-defeat-review'),
  btnRetryGym: document.getElementById('btn-retry-gym'),
  btnDefeatHome: document.getElementById('btn-defeat-home'),

  // 錯題溫習報告畫面
  reviewTitle: document.getElementById('review-title'),
  reviewSummary: document.getElementById('review-summary'),
  btnExportTxt: document.getElementById('btn-export-txt'),
  btnExportPng: document.getElementById('btn-export-png'),
  exportStatusMsg: document.getElementById('export-status-msg'),
  reviewPerfectBox: document.getElementById('review-perfect-box'),
  reviewMistakeList: document.getElementById('review-mistake-list'),
  btnReviewRetry: document.getElementById('btn-review-retry'),
  btnReviewHome: document.getElementById('btn-review-home'),

  // 彈窗 1：答錯解析卡
  modalExplanation: document.getElementById('modal-explanation'),
  modalCounterText: document.getElementById('modal-counter-text'),
  modalUserAnswer: document.getElementById('modal-user-answer'),
  modalCorrectAnswer: document.getElementById('modal-correct-answer'),
  modalExplanationText: document.getElementById('modal-explanation-text'),
  btnModalContinue: document.getElementById('btn-modal-continue'),

  // 彈窗 2：分節刷題選擇器
  modalSectionPicker: document.getElementById('modal-section-picker'),
  pickerTitle: document.getElementById('picker-title'),
  pickerDesc: document.getElementById('picker-desc'),
  pickerButtons: document.getElementById('picker-buttons'),
  btnPickerClose: document.getElementById('btn-picker-close'),

  // 彈窗 3：隱藏道館解鎖慶祝
  modalHiddenUnlock: document.getElementById('modal-hidden-unlock'),
  unlockBossSprite: document.getElementById('unlock-boss-sprite'),
  btnUnlockOk: document.getElementById('btn-unlock-ok'),

  // 彈窗 4：榮譽榜
  modalLeaderboard: document.getElementById('modal-leaderboard'),
  btnLbClose: document.getElementById('btn-lb-close'),
  lbProfileText: document.getElementById('lb-profile-text'),
  btnLbEditProfile: document.getElementById('btn-lb-edit-profile'),
  lbProfileForm: document.getElementById('lb-profile-form'),
  inpClass: document.getElementById('inp-class'),
  inpNo: document.getElementById('inp-no'),
  inpName: document.getElementById('inp-name'),
  btnLbSaveProfile: document.getElementById('btn-lb-save-profile'),
  lbProfileError: document.getElementById('lb-profile-error'),
  lbTabAll: document.getElementById('lb-tab-all'),
  lbTabClass: document.getElementById('lb-tab-class'),
  btnLbSyncNow: document.getElementById('btn-lb-sync-now'),
  btnLbRefresh: document.getElementById('btn-lb-refresh'),
  lbLoading: document.getElementById('lb-loading'),
  lbNotice: document.getElementById('lb-notice'),
  lbList: document.getElementById('lb-list')
};

// ==================== 文字與陣列輔助函式 ====================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRichText(str) {
  return escapeHtml(str).replace(/【([^】]+)】/g, '<span class="hl-key">$1</span>');
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getUnitLabel(unitNum) {
  return `單元${UNIT_NUM_ZH[unitNum] || unitNum}`;
}

function getExplanationText(q) {
  if (q.explanation && q.explanation.trim()) {
    return q.explanation.trim();
  }
  const ansLetter = OPTION_LABELS[q.answerIndex] || 'A';
  const ansBody = q.options[q.answerIndex] || '';
  return `正確答案為「${ansLetter}. ${ansBody}」。建議對照課文原文與註釋溫習此知識點。`;
}

function makeCanvasBox(renderFn, className = 'pixel-canvas') {
  const c = document.createElement('canvas');
  c.className = className;
  renderFn(c);
  return c;
}

// ==================== 題庫標準化 ====================
function normalizeGym(raw) {
  const element = raw.elementType || '儒家系';
  const attacks = ELEMENT_ATTACKS[element] || ELEMENT_ATTACKS['儒家系'];

  const normalizedQuestions = (raw.questions || []).map((q, idx) => {
    const optsArray = Array.isArray(q.options)
      ? q.options
      : OPTION_LABELS.map((key) => q.options?.[key] ?? '');
    const answerIndex =
      typeof q.answerIndex === 'number'
        ? q.answerIndex
        : Math.max(0, OPTION_LABELS.indexOf(String(q.answer || 'A').toUpperCase()));
    const stageNum = Number(q.stage) || 1;
    const section = q.section || '綜合題目';

    return {
      id: q.id ?? idx + 1,
      stage: stageNum,
      section,
      tag: `第 ${stageNum} 關・${section}`,
      question: q.question || '',
      options: optsArray,
      answerIndex,
      explanation: q.explanation || ''
    };
  });

  const sectionOrder = [];
  const sectionCounts = {};
  for (const q of normalizedQuestions) {
    if (!sectionCounts[q.section]) {
      sectionOrder.push(q.section);
      sectionCounts[q.section] = 0;
    }
    sectionCounts[q.section]++;
  }

  const stages = (raw.stages || []).map((st, idx) => {
    const stageNum = Number(st.stage) || idx + 1;
    return {
      stage: stageNum,
      isBoss: stageNum === 3,
      enemy: {
        name: st.enemyName || `第 ${stageNum} 關山海小精靈`,
        level: Number(st.level) || stageNum,
        element,
        attackName: attacks[Math.min(stageNum - 1, attacks.length - 1)]
      }
    };
  });

  return {
    unit: raw.unit,
    gymId: raw.gymId,
    title: raw.title,
    shortName: raw.title.replace(/[《》]|（.*?）/g, '') || raw.gymId,
    author: raw.author,
    element,
    badgeName: raw.badgeName || `${raw.title}徽章`,
    isHidden: Boolean(raw.isHidden),
    unlockCondition: raw.unlockCondition || '',
    totalQuestions: normalizedQuestions.length,
    stages,
    sections: sectionOrder.map((name) => ({ name, count: sectionCounts[name] })),
    questions: normalizedQuestions
  };
}

// ==================== 動態抽題（跨次重玩優先不重複） ====================
function buildChallengeStages(gym) {
  const perStage = gym.isHidden ? 5 : 3;
  const seenSet = new Set(progress.seenQuestionIds[gym.gymId] || []);

  const runStages = gym.stages.map((st) => {
    const stagePool = gym.questions.filter((q) => q.stage === st.stage);
    const standalone = stagePool.filter((q) => !q.question.startsWith('承上題'));
    const basePool = standalone.length >= perStage ? standalone : stagePool;

    const unseen = basePool.filter((q) => !seenSet.has(q.id));
    let picked = [];

    if (unseen.length >= perStage) {
      picked = shuffleArray(unseen).slice(0, perStage);
    } else {
      picked = [...shuffleArray(unseen)];
      const pickedIds = new Set(picked.map((q) => q.id));
      const refillPool = basePool.filter((q) => !pickedIds.has(q.id));
      picked.push(...shuffleArray(refillPool).slice(0, perStage - picked.length));
      basePool.forEach((q) => seenSet.delete(q.id));
    }

    picked.forEach((q) => seenSet.add(q.id));

    return {
      ...st,
      questions: picked
    };
  });

  progress.seenQuestionIds[gym.gymId] = Array.from(seenSet);
  saveProgress();
  return runStages.filter((s) => s.questions.length > 0);
}

// ==================== 分節 / 全題庫順序特訓 & 隨機大亂鬥組裝 ====================
function splitQuestionsAcrossStages(gym, questions) {
  const stages = gym.stages;
  const total = questions.length;
  if (total === 0) return [];
  const chunkSize = Math.ceil(total / stages.length);
  return stages
    .map((st, idx) => ({
      ...st,
      questions: questions.slice(idx * chunkSize, (idx + 1) * chunkSize)
    }))
    .filter((st) => st.questions.length > 0);
}

function buildDrillStages(gym, sectionName = null, randomized = false) {
  if (randomized) {
    const pool = shuffleArray(gym.questions);
    return splitQuestionsAcrossStages(gym, pool);
  }

  const filtered = sectionName
    ? gym.questions.filter((q) => q.section === sectionName)
    : [...gym.questions];

  const grouped = gym.stages
    .map((st) => ({
      ...st,
      questions: filtered.filter((q) => q.stage === st.stage)
    }))
    .filter((st) => st.questions.length > 0);

  if (grouped.length === 0 && filtered.length > 0) {
    return [{ ...gym.stages[0], questions: filtered }];
  }
  return grouped;
}

// ==================== 第 14 隱藏道館：《山海終極試煉》（#40–#42 大亂鬥 / #43–#45 零容錯死亡模式） ====================
function buildAbyssGym(subMode = 'chaos') {
  const mainQuestions = allGyms.filter((g) => !g.isHidden).flatMap((g) => g.questions);
  const allQuestions = allGyms.flatMap((g) => g.questions);
  const isDeath = subMode === 'death';

  const chaosStages = [
    {
      stage: 1,
      isBoss: false,
      spiritId: 40,
      enemy: { name: '駁', element: '傳說系', level: 80, attackName: '戰鼓雷蹄' }
    },
    {
      stage: 2,
      isBoss: false,
      spiritId: 41,
      enemy: { name: '蠱雕', element: '傳說系', level: 85, attackName: '啼音幻惑' }
    },
    {
      stage: 3,
      isBoss: true,
      spiritId: 42,
      enemy: { name: '鴸', element: '傳說系', level: 90, attackName: '五指幽爪' }
    }
  ];

  const deathStages = [
    {
      stage: 1,
      isBoss: false,
      spiritId: 43,
      enemy: { name: '欽原', element: '傳說系', level: 92, attackName: '劇毒蜂針' }
    },
    {
      stage: 2,
      isBoss: false,
      spiritId: 44,
      enemy: { name: '蜚', element: '傳說系', level: 96, attackName: '赤瞳疫尾' }
    },
    {
      stage: 3,
      isBoss: true,
      spiritId: 45,
      enemy: { name: '三足烏', element: '傳說系', level: 100, attackName: '赤日焚天' }
    }
  ];

  return {
    gymId: 'hidden_abyss',
    spriteGymId: 'hidden_abyss',
    subMode,
    unit: 14,
    isHidden: true,
    isAbyss: true,
    title: isDeath ? '山海終極試煉・死亡模式' : '山海終極試煉・跨篇章大亂鬥',
    shortName: '山海終極試煉',
    author: isDeath ? '零容錯 6 連勝（#43–#45）' : '90 秒跨篇章輪替戰（#40–#42）',
    element: '傳說系',
    badgeName: isDeath ? '「文淵狀元」赤金篆印' : '山海大亂鬥徽章',
    totalQuestions: isDeath ? allQuestions.length : mainQuestions.length,
    stages: isDeath ? deathStages : chaosStages,
    sections: [],
    questions: isDeath ? allQuestions : mainQuestions
  };
}

// ==================== 本地存檔與已解鎖屬性 ====================
function defaultProgress() {
  return {
    clearedGyms: [],
    bestAccuracyByGym: {},
    seenQuestionIds: {},
    totalCorrect: 0,
    activeElement: '儒家系',
    hiddenUnlockedNotified: false,
    clearedChaos14: false,
    clearedDeath14: false,
    shinyUnlocked: false,
    shinyEnabled: false,
    lastFullDrillReport: null
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    const merged = {
      clearedGyms: Array.isArray(parsed.clearedGyms) ? parsed.clearedGyms : [],
      bestAccuracyByGym:
        parsed.bestAccuracyByGym && typeof parsed.bestAccuracyByGym === 'object'
          ? parsed.bestAccuracyByGym
          : {},
      seenQuestionIds:
        parsed.seenQuestionIds && typeof parsed.seenQuestionIds === 'object'
          ? parsed.seenQuestionIds
          : {},
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      activeElement: parsed.activeElement || '儒家系',
      hiddenUnlockedNotified: Boolean(parsed.hiddenUnlockedNotified),
      clearedChaos14: Boolean(parsed.clearedChaos14),
      clearedDeath14: Boolean(parsed.clearedDeath14),
      shinyUnlocked: Boolean(parsed.shinyUnlocked),
      shinyEnabled: Boolean(parsed.shinyEnabled),
      lastFullDrillReport: parsed.lastFullDrillReport || null
    };
    SpriteEngine.setShinyMode(merged.shinyEnabled);
    return merged;
  } catch {
    return defaultProgress();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

function getUnlockedElements() {
  const unlocked = new Set(BASE_UNLOCKED_ELEMENTS);
  for (const gym of allGyms) {
    if (progress.clearedGyms.includes(gym.gymId)) {
      unlocked.add(gym.element);
    }
  }
  return ELEMENT_LIST.filter((e) => unlocked.has(e));
}

function countClearedMainGyms() {
  return mainGyms.filter((g) => progress.clearedGyms.includes(g.gymId)).length;
}

function isHiddenGymUnlocked() {
  return mainGyms.length > 0 && countClearedMainGyms() >= mainGyms.length;
}

// ==================== 畫面切換與頂部列 ====================
const SCREEN_LABELS = {
  title: '中文小精寶',
  home: '十二道館大地圖',
  battle: '道館對戰',
  capture: '收服山海小精靈',
  pokedex: '全 39 隻山海小精靈圖鑑',
  defeat: '挑戰結果',
  review: '錯題溫習報告'
};

function validateProfileFormFields(classEl, noEl, nameEl, errorEl, submitBtn, showMissingSelectError = false) {
  const nameRaw = nameEl.value;
  const nameCheck = validateStudentName(nameRaw);
  const fullCheck = validateStudentProfile({
    className: classEl.value,
    studentNo: noEl.value,
    name: nameRaw
  });

  if (submitBtn) {
    submitBtn.disabled = !fullCheck.ok;
  }

  // 若姓名已有輸入但不合規（禁語／非法字元／超長），立即顯示對應紅字提示
  if (nameRaw.trim().length > 0 && !nameCheck.ok) {
    errorEl.textContent = nameCheck.error;
    errorEl.classList.remove('hidden');
  } else if (showMissingSelectError && !fullCheck.ok) {
    errorEl.textContent = fullCheck.error;
    errorEl.classList.remove('hidden');
  } else {
    errorEl.classList.add('hidden');
  }

  return fullCheck;
}

let googleGisRendered = false;

function initGoogleSignInGate() {
  const clientId = String(GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    el.googleSigninBtnWrap.innerHTML = '';
    if (el.googleConfigHint) el.googleConfigHint.classList.remove('hidden');
    return;
  }

  if (el.googleConfigHint) el.googleConfigHint.classList.add('hidden');
  if (googleGisRendered) return;

  const tryRender = () => {
    if (!window.google?.accounts?.id) {
      setTimeout(tryRender, 300);
      return;
    }
    googleGisRendered = true;
    window.google.accounts.id.initialize({
      client_id: clientId,
      hd: ALLOWED_EMAIL_DOMAIN,
      auto_select: false,
      callback: (response) => {
        const res = verifyGoogleCredential(response?.credential);
        if (!res.ok) {
          audio.playWrong();
          el.titleGoogleError.textContent = res.error;
          el.titleGoogleError.classList.remove('hidden');
          return;
        }
        audio.playStageClear();
        el.titleGoogleError.classList.add('hidden');
        syncTitleAuthUI(false);
      }
    });
    el.googleSigninBtnWrap.innerHTML = '';
    window.google.accounts.id.renderButton(el.googleSigninBtnWrap, {
      theme: 'filled_blue',
      size: 'large',
      text: 'signin_with',
      shape: 'rectangular',
      locale: 'zh_HK',
      width: 280
    });
  };
  tryRender();
}

function syncTitleAuthUI(forceEdit = false) {
  const requireGoogleAuth = Boolean(String(GOOGLE_CLIENT_ID || '').trim());
  const googleAuth = loadGoogleAuth();
  const googleAuthed = hasValidGoogleAuth(googleAuth);

  // 若已設定 GOOGLE_CLIENT_ID，須先通過本校 Google 帳戶（@blcwc.edu.hk）登入；未設定時直接略過以便本機／試玩
  el.titleGoogleGate.classList.toggle('hidden', !requireGoogleAuth || googleAuthed);
  el.titleGoogleBadge.classList.toggle('hidden', !requireGoogleAuth || !googleAuthed);

  if (requireGoogleAuth && !googleAuthed) {
    el.titleLoginCard.classList.add('hidden');
    el.titleWelcomeBar.classList.add('hidden');
    el.titleMenu.classList.add('hidden');
    initGoogleSignInGate();
    return;
  }

  el.titleGoogleError.classList.add('hidden');
  if (googleAuthed) {
    el.titleGoogleEmail.textContent = `📧 ${googleAuth.email}`;
  }

  // 步驟 2：班別／學號／姓名報到
  const profile = loadStudentProfile();
  const hasAnySavedValue = Boolean(profile.className || profile.studentNo || profile.name);
  const registered = hasStudentProfile(profile) && !forceEdit;

  populateClassSelect(el.titleInpClass, profile.className);
  populateStudentNoSelect(el.titleInpNo, profile.studentNo);
  el.titleInpName.value = profile.name;
  validateProfileFormFields(
    el.titleInpClass,
    el.titleInpNo,
    el.titleInpName,
    el.titleLoginError,
    el.btnTitleLoginSubmit,
    hasAnySavedValue && !registered
  );

  el.titleLoginCard.classList.toggle('hidden', registered);
  el.titleWelcomeBar.classList.toggle('hidden', !registered);
  el.titleMenu.classList.toggle('hidden', !registered);

  if (registered) {
    el.titleWelcomeText.textContent = `🎮 歡迎回來：${profile.className} #${profile.studentNo} ${profile.name}`;
  }
}

function startTitleShowcase() {
  stopTitleShowcase();
  syncBgmButton();
  syncTitleAuthUI(false);

  const renderCurrent = () => {
    const item = TITLE_SHOWCASE_LIST[titleShowcaseIndex % TITLE_SHOWCASE_LIST.length];
    renderEnemyToCanvas(el.titleSpiritCanvas, item.gymId, item.stage, 4, true);
    el.titleSpiritLabel.textContent = item.label;
    triggerTempClass(el.titleSpiritCanvas, 'gb-spirit-slide', 400);
  };

  renderCurrent();
  titleShowcaseTimer = setInterval(() => {
    titleShowcaseIndex = (titleShowcaseIndex + 1) % TITLE_SHOWCASE_LIST.length;
    renderCurrent();
  }, 2600);
}

function stopTitleShowcase() {
  if (titleShowcaseTimer) {
    clearInterval(titleShowcaseTimer);
    titleShowcaseTimer = null;
  }
  SpriteEngine.stopIdleAnimation(el.titleSpiritCanvas);
}

function showScreen(name) {
  stopTypewriter();
  if (name !== 'title') {
    stopTitleShowcase();
  }
  if (name !== 'battle') {
    stopBattleTimer();
    if (el.enemyCanvas) {
      SpriteEngine.stopIdleAnimation(el.enemyCanvas);
    }
  }
  Object.entries(el.screens).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });

  if (name === 'battle' && battle.gym) {
    const modeTag =
      battle.mode === 'abyss_death'
        ? '零容錯死亡模式'
        : battle.mode === 'abyss_chaos'
          ? '跨篇章大亂鬥（90s）'
          : battle.mode === 'death'
            ? '死亡模式'
            : battle.mode === 'drill'
              ? battle.sectionLabel
                ? `特訓・${battle.sectionLabel}`
                : '全題庫特訓'
              : '道館挑戰';
    el.topScreenLabel.textContent = `《${battle.gym.shortName}》${modeTag}`;
  } else {
    el.topScreenLabel.textContent = SCREEN_LABELS[name] || '中文小精寶';
  }

  el.btnBackHome.classList.toggle('hidden', name === 'home' || name === 'title');

  if (name === 'title') {
    startTitleShowcase();
  } else if (name === 'home') {
    audio.setBgmTrack('overworld');
    renderHome();
  } else if (name === 'pokedex' || name === 'review' || name === 'defeat') {
    audio.setBgmTrack('overworld');
    if (name === 'pokedex') renderPokedex();
  } else if (name === 'capture') {
    audio.setBgmTrack('victory');
  }
}

function syncMuteButton() {
  const muted = audio.isMuted();
  el.btnMute.setAttribute('aria-pressed', String(muted));
  el.muteIcon.textContent = muted ? '🔇' : '🔊';
  el.muteText.textContent = muted ? '已靜音' : '音效開';
  syncBgmButton();
}

function syncBgmButton() {
  const on = audio.isBgmEnabled() && !audio.isMuted();
  el.btnBgm.setAttribute('aria-pressed', String(on));
  el.bgmIcon.textContent = on ? '🎵' : '🔇';
  el.bgmText.textContent = on ? '音樂開' : '音樂關';
  if (el.titleOptionsState) {
    el.titleOptionsState.textContent = on ? '音樂開' : '音樂關';
  }
}

// ==================== 畫面 A：十二道館大地圖渲染 ====================
function renderHome() {
  el.homePlayerSprite.innerHTML = '';
  el.homePlayerSprite.appendChild(makeCanvasBox((c) => renderPlayerToCanvas(c, 5)));

  el.homeEnemySprite.innerHTML = '';
  el.homeEnemySprite.appendChild(makeCanvasBox((c) => renderEnemyToCanvas(c, 'hidden_cross', 3, 4)));

  el.homeBadgeIcon.innerHTML = getBadgeSprite('傳說系', '總徽章圖示');

  const clearedMain = countClearedMainGyms();
  const totalMain = mainGyms.length;
  el.homeBadgeIcon.classList.toggle('locked', clearedMain === 0);
  el.homeBadgeCount.textContent = `${clearedMain} / ${totalMain}`;
  if (el.homeTotalCorrect) {
    el.homeTotalCorrect.textContent = `${progress.totalCorrect || 0} 題`;
  }

  const scores = Object.values(progress.bestAccuracyByGym).filter((v) => typeof v === 'number');
  if (scores.length > 0) {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    el.homeBestAccuracy.textContent = `${avg}%`;
  } else {
    el.homeBestAccuracy.textContent = '--%';
  }

  el.homeBankInfo.textContent = `收錄 ${totalMain} 篇指定範文＋隱藏跨篇章冠軍道館（共 ${worldData.totalQuestions} 題・39 隻像素山海小精靈）`;

  const savedReport = progress.lastFullDrillReport;
  el.btnOpenLastReport.classList.toggle('hidden', !savedReport);
  if (savedReport) {
    el.btnOpenLastReport.textContent = `📝 上次特訓報告（${savedReport.mistakes.length} 錯題）`;
  }

  el.gymMapGrid.innerHTML = mainGyms
    .map((gym) => {
      const cleared = progress.clearedGyms.includes(gym.gymId);
      const bestAcc = progress.bestAccuracyByGym[gym.gymId];
      const accText = typeof bestAcc === 'number' ? `最高 ${bestAcc}%` : '最高 --%';
      const badgeSvg = getBadgeSprite(gym.element, gym.badgeName);

      return `
        <article class="gym-card pixel-box-sm ${cleared ? 'cleared' : ''}" data-gym-id="${gym.gymId}">
          <div class="gym-card-top">
            <div class="gym-card-meta">
              <span class="unit-tag">${getUnitLabel(gym.unit)}</span>
              <span class="type-badge" data-el="${escapeHtml(gym.element)}">${escapeHtml(gym.element)}</span>
            </div>
            <div class="gym-badge-icon ${cleared ? '' : 'locked'}" title="${cleared ? `已獲得「${escapeHtml(gym.badgeName)}」` : '尚未通關'}">
              ${badgeSvg}
            </div>
          </div>
          <h3 class="gym-card-title">${escapeHtml(gym.title)}</h3>
          <div class="gym-card-sub">
            <span>${escapeHtml(gym.author)}・${gym.totalQuestions} 題</span>
            <span class="gym-acc-pill ${typeof bestAcc === 'number' ? 'has-score' : ''}">${accText}</span>
          </div>
          <div class="gym-card-actions">
            <button class="pixel-btn pixel-btn-primary btn-gym-challenge" type="button" data-gym-id="${gym.gymId}">
              ⚔️ 道館挑戰
            </button>
            <button class="pixel-btn pixel-btn-secondary btn-gym-drill" type="button" data-gym-id="${gym.gymId}">
              📚 全題庫特訓
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  renderHiddenGymCard(clearedMain, totalMain);

  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';

  if (isHiddenGymUnlocked() && (!progress.hiddenUnlockedNotified || pendingUnlockCelebration)) {
    pendingUnlockCelebration = false;
    progress.hiddenUnlockedNotified = true;
    saveProgress();
    showHiddenUnlockModal();
  }
}

function renderHiddenGymCard(clearedMain, totalMain) {
  if (!hiddenGym) {
    el.hiddenGymSlot.innerHTML = '';
    return;
  }

  const unlocked = isHiddenGymUnlocked();
  const clearedHidden = progress.clearedGyms.includes(hiddenGym.gymId);
  const bestAcc = progress.bestAccuracyByGym[hiddenGym.gymId];
  const accText = typeof bestAcc === 'number' ? `最高 ${bestAcc}%` : '最高 --%';
  const pct = Math.min(100, Math.round((clearedMain / Math.max(1, totalMain)) * 100));

  if (!unlocked) {
    el.hiddenStatusHint.textContent = `進度：${clearedMain} / ${totalMain} 枚主道館徽章`;
    el.hiddenGymSlot.innerHTML = `
      <div class="hidden-card-locked pixel-box" data-hidden-locked="true">
        <div class="hidden-locked-row">
          <div class="hidden-silhouette" id="hidden-sil-slot"></div>
          <div>
            <h3 class="hidden-locked-title">？？？神秘隱藏道館</h3>
            <p class="hidden-locked-desc">需集齊 12 枚主道館徽章解鎖（目前進度：${clearedMain} / ${totalMain}）。解鎖後將迎戰跨篇章終極試煉！</p>
          </div>
        </div>
        <div class="unlock-progress-track" role="progressbar" aria-valuenow="${clearedMain}" aria-valuemin="0" aria-valuemax="${totalMain}">
          <div class="unlock-progress-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
    const sil = el.hiddenGymSlot.querySelector('#hidden-sil-slot');
    if (sil) sil.appendChild(makeCanvasBox((c) => renderEnemyToCanvas(c, 'hidden_cross', 3, 3)));
    renderHiddenGym14(false, clearedMain, totalMain, pct);
    return;
  }

  el.hiddenStatusHint.textContent = '★ 已解鎖！每關隨機抽 5 題（共 15 題）';
  el.hiddenGymSlot.innerHTML = `
    <article class="hidden-card-unlocked pixel-box" data-gym-id="${hiddenGym.gymId}" data-hidden-unlocked="true">
      <div class="gym-card-top">
        <div class="gym-card-meta">
          <span class="unit-tag">${getUnitLabel(hiddenGym.unit)}・冠軍試煉</span>
          <span class="type-badge" data-el="傳說系">${escapeHtml(hiddenGym.element)}</span>
          <span class="gym-acc-pill ${typeof bestAcc === 'number' ? 'has-score' : ''}">${accText}</span>
        </div>
        <div class="gym-badge-icon ${clearedHidden ? '' : 'locked'}" title="${escapeHtml(hiddenGym.badgeName)}">
          ${getBadgeSprite('傳說系', hiddenGym.badgeName)}
        </div>
      </div>
      <div class="hidden-card-body">
        <div class="hidden-boss-preview" id="hidden-boss-slot"></div>
        <div style="flex:1">
          <h3 class="gym-card-title">${escapeHtml(hiddenGym.title)}・隱藏冠軍：文言宗師</h3>
          <p class="picker-desc">${escapeHtml(hiddenGym.author)}・共 ${hiddenGym.totalQuestions} 題跨篇章綜合題（冠軍挑戰每關抽 5 題，共 15 題）</p>
        </div>
      </div>
      <div class="gym-card-actions">
        <button class="pixel-btn pixel-btn-accent btn-gym-challenge" type="button" data-gym-id="${hiddenGym.gymId}">
          ⚔️ 冠軍挑戰（15 題）
        </button>
        <button class="pixel-btn pixel-btn-secondary btn-gym-drill" type="button" data-gym-id="${hiddenGym.gymId}">
          📚 全題庫特訓（${hiddenGym.totalQuestions} 題）
        </button>
      </div>
    </article>
  `;
  const bossSlot = el.hiddenGymSlot.querySelector('#hidden-boss-slot');
  if (bossSlot) bossSlot.appendChild(makeCanvasBox((c) => renderEnemyToCanvas(c, 'hidden_cross', 3, 4)));

  renderHiddenGym14(true, clearedMain, totalMain, pct);
}

let activeAbyssTab = 'chaos';

function isGym14Unlocked() {
  const hidden13 = allGyms.find((g) => g.isHidden);
  return isHiddenGymUnlocked() && Boolean(hidden13 && progress.clearedGyms.includes(hidden13.gymId));
}

function renderHiddenGym14(_unused, clearedMain, totalMain, pct) {
  if (!el.hiddenGym14Slot || !el.hiddenGym14TopSlot) return;
  const unlocked14 = isGym14Unlocked() || teacherPreviewMode;
  const hidden13Cleared = Boolean(
    allGyms.find((g) => g.isHidden && progress.clearedGyms.includes(g.gymId))
  );
  const clearedTotal13 = clearedMain + (hidden13Cleared ? 1 : 0);
  const pct13 = Math.min(100, Math.round((clearedTotal13 / 13) * 100));

  el.hiddenGym14TopWrap.classList.toggle('hidden', !unlocked14);
  el.hiddenGym14BottomWrap.classList.toggle('hidden', unlocked14);

  if (!unlocked14) {
    el.hidden14StatusHint.textContent = `需通關道館 1 至道館 13 解鎖（進度：${clearedTotal13} / 13）`;
    el.hiddenGym14Slot.innerHTML = `
      <div class="hidden-card-locked pixel-box" data-hidden-14-locked="true">
        <div class="hidden-locked-row">
          <div class="hidden-silhouette" id="hidden-14-sil-slot"></div>
          <div>
            <h3 class="hidden-locked-title">？？？道館 14：山海終極試煉</h3>
            <p class="hidden-locked-desc">通關道館 1 至道館 13 後於首頁地圖頂部解鎖！內建「跨篇章大亂鬥（90 秒・#40–#42）」及「零容錯死亡模式（1 格血・#43–#45）」雙挑戰。</p>
          </div>
        </div>
        <div class="unlock-progress-track" role="progressbar" aria-valuenow="${clearedTotal13}" aria-valuemin="0" aria-valuemax="13">
          <div class="unlock-progress-fill" style="width: ${pct13}%"></div>
        </div>
      </div>
    `;
    const sil14 = el.hiddenGym14Slot.querySelector('#hidden-14-sil-slot');
    if (sil14) {
      sil14.appendChild(
        makeCanvasBox((c) => SpriteEngine.renderSprite(c, 45, { frame: 0, silhouette: true, scale: 3 }))
      );
    }
    return;
  }

  const isChaos = activeAbyssTab === 'chaos';
  const rosterIds = isChaos ? [40, 41, 42] : [43, 44, 45];
  const clearedTag =
    progress.clearedDeath14
      ? '<span class="seal-award-chip">印・文淵狀元</span>'
      : progress.clearedChaos14
        ? '<span class="gym-acc-pill has-score">大亂鬥已通關</span>'
        : '<span class="stage-chip">尚未制霸</span>';

  el.hiddenGym14TopSlot.innerHTML = `
    <article class="hidden-card-unlocked abyss-card-unlocked pixel-box" data-gym-id="hidden_abyss">
      <div class="gym-card-top">
        <div class="gym-card-meta">
          <span class="unit-tag">道館 14・山海終極試煉</span>
          <span class="type-badge" data-el="傳說系">傳說系</span>
          ${clearedTag}
        </div>
        <div class="gym-badge-icon ${progress.clearedDeath14 ? '' : 'locked'}" title="「文淵狀元」赤金篆印">
          ${getBadgeSprite('傳說系', '「文淵狀元」赤金篆印')}
        </div>
      </div>

      <div class="abyss-mode-tabs" role="tablist" aria-label="道館 14 模式選擇">
        <button class="abyss-mode-tab ${isChaos ? 'active' : ''}" type="button" data-abyss-tab="chaos">
          🎲 模式一：跨篇章大亂鬥
        </button>
        <button class="abyss-mode-tab ${!isChaos ? 'active' : ''}" type="button" data-abyss-tab="death">
          💀 模式二：零容錯死亡模式
        </button>
      </div>

      <div class="abyss-mode-panel">
        <div class="abyss-roster-row" id="abyss-roster-row"></div>
        ${
          isChaos
            ? `<p class="picker-desc"><strong>90 秒限時輪替戰：</strong>隨機混合全部 12 篇範文題目（共 6 題），每答對 2 題觸發煙霧輪換 <strong>#40 駁 → #41 蠱雕 → #42 鴸</strong>！</p>
               <button class="pixel-btn pixel-btn-chaos btn-abyss-chaos" type="button">
                 ⚔️ 開始跨篇章大亂鬥（90 秒・迎戰 #40–#42）
               </button>`
            : `<p class="picker-desc"><strong>公開試零容錯高壓試煉：</strong>禁用所有補血與道具，<strong>血量鎖定 1 格（答錯任何 1 題即敗）</strong>！連續答對 6 題擊敗 <strong>#43 欽原 → #44 蜚 → #45 三足烏</strong>，獲頒「文淵狀元」赤金篆印並解鎖全 45 隻鎏金異色！</p>
               <button class="pixel-btn pixel-btn-death btn-abyss-death" type="button">
                 💀 開始零容錯死亡模式（1 HP・迎戰 #43–#45）
               </button>`
        }
      </div>
    </article>
  `;

  const rosterRow = el.hiddenGym14TopSlot.querySelector('#abyss-roster-row');
  if (rosterRow) {
    rosterIds.forEach((id, idx) => {
      if (idx > 0) {
        const arr = document.createElement('span');
        arr.className = 'evo-arrow';
        arr.textContent = '▶';
        rosterRow.appendChild(arr);
      }
      const sp = SpriteEngine.getSpiritById(id);
      const chip = document.createElement('div');
      chip.className = 'abyss-roster-chip';
      const cv = document.createElement('canvas');
      SpriteEngine.renderSprite(cv, id, { frame: 0, scale: 2 });
      const lbl = document.createElement('span');
      lbl.textContent = `${sp.code} ${sp.name}`;
      chip.appendChild(cv);
      chip.appendChild(lbl);
      rosterRow.appendChild(chip);
    });
  }
}

function showHiddenUnlockModal() {
  el.unlockBossSprite.innerHTML = '';
  el.unlockBossSprite.appendChild(makeCanvasBox((c) => renderEnemyToCanvas(c, 'hidden_cross', 3, 5)));
  el.modalHiddenUnlock.classList.remove('hidden');
  audio.playVictoryFanfare();
}

// ==================== 分節刷題特訓選擇器（含隨機大亂鬥模式） ====================
function openSectionPicker(gym) {
  audio.playClick();
  el.pickerTitle.textContent = `《${gym.shortName}》全題庫特訓・選擇刷題模式`;
  el.pickerButtons.innerHTML = `
    <button class="pixel-btn pixel-btn-primary" type="button" id="btn-pick-all-sections">
      📚 全部章節順序特訓（共 ${gym.totalQuestions} 題）
    </button>
    <button class="pixel-btn pixel-btn-chaos" type="button" id="btn-pick-chaos-drill">
      🎲 隨機大亂鬥模式（全篇 ${gym.totalQuestions} 題・隨機打亂順序）
    </button>
    <div class="picker-section-grid">
      ${gym.sections
        .map(
          (sec) => `
          <button class="picker-sec-btn" type="button" data-section="${escapeHtml(sec.name)}">
            <span>${escapeHtml(sec.name)}</span>
            <span class="picker-sec-count">${sec.count} 題</span>
          </button>
        `
        )
        .join('')}
    </div>
  `;

  el.pickerButtons.querySelector('#btn-pick-all-sections').addEventListener('click', () => {
    el.modalSectionPicker.classList.add('hidden');
    startBattle(gym, 'drill', null);
  });

  el.pickerButtons.querySelector('#btn-pick-chaos-drill').addEventListener('click', () => {
    el.modalSectionPicker.classList.add('hidden');
    startBattle(gym, 'drill', '隨機大亂鬥', { randomized: true });
  });

  el.pickerButtons.querySelectorAll('.picker-sec-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const secName = btn.dataset.section;
      el.modalSectionPicker.classList.add('hidden');
      startBattle(gym, 'drill', secName);
    });
  });

  el.modalSectionPicker.classList.remove('hidden');
}

let battleTimerInterval = null;
let battleSecondsLeft = 0;

function stopBattleTimer() {
  if (battleTimerInterval) {
    clearInterval(battleTimerInterval);
    battleTimerInterval = null;
  }
  if (el.battleTimerBadge) {
    el.battleTimerBadge.classList.add('hidden');
    el.battleTimerBadge.classList.remove('is-urgent');
  }
}

function startBattleTimer(seconds = 90) {
  stopBattleTimer();
  battleSecondsLeft = seconds;
  if (!el.battleTimerBadge) return;
  el.battleTimerBadge.textContent = `⏱ ${battleSecondsLeft}s`;
  el.battleTimerBadge.classList.remove('hidden', 'is-urgent');

  battleTimerInterval = setInterval(() => {
    battleSecondsLeft--;
    if (battleSecondsLeft <= 0) {
      stopBattleTimer();
      el.modalExplanation.classList.add('hidden');
      battle.playerHp = 0;
      enterDefeatScreen();
      return;
    }
    el.battleTimerBadge.textContent = `⏱ ${battleSecondsLeft}s`;
    el.battleTimerBadge.classList.toggle('is-urgent', battleSecondsLeft <= 15);
    if (battleSecondsLeft === 15) {
      audio.playLowHpAlert();
    }
  }, 1000);
}

// ==================== 畫面 B：回合制戰鬥（45 隻像素圖＋屬性相剋＋粒子特效） ====================
function startBattle(gym, mode = 'challenge', sectionLabel = null, opts = {}) {
  audio.playClick();
  stopBattleTimer();
  const unlockedEls = getUnlockedElements();
  const initialEl = unlockedEls.includes(progress.activeElement)
    ? progress.activeElement
    : unlockedEls[0] || '儒家系';

  battle.gym = gym;
  battle.mode = mode;
  battle.subMode = gym.subMode || null;
  battle.sectionLabel = sectionLabel;
  battle.activeElement = initialEl;
  battle.potions = mode === 'drill' ? 3 : 0;
  battle.masteryStars = 0;
  battle.stageEarlyKoAwarded = false;

  if (mode === 'abyss_chaos') {
    const picked6 = shuffleArray(gym.questions).slice(0, 6);
    battle.runStages = splitQuestionsAcrossStages(gym, picked6);
  } else if (mode === 'abyss_death') {
    const advPool = gym.questions.filter((q) => q.stage >= 2);
    const pool = advPool.length >= 6 ? advPool : gym.questions;
    const picked6 = shuffleArray(pool).slice(0, 6);
    battle.runStages = splitQuestionsAcrossStages(gym, picked6);
  } else if (Array.isArray(opts.customQuestions) && opts.customQuestions.length > 0) {
    battle.runStages = splitQuestionsAcrossStages(gym, opts.customQuestions);
  } else if (mode === 'drill') {
    battle.runStages = buildDrillStages(gym, opts.randomized ? null : sectionLabel, Boolean(opts.randomized));
  } else {
    battle.runStages = buildChallengeStages(gym);
  }

  battle.stageIndex = 0;
  battle.questionIndexInStage = 0;
  battle.globalQuestionIndex = 0;
  battle.totalQuestions = battle.runStages.reduce((sum, s) => sum + s.questions.length, 0);
  // 零容錯死亡模式鎖定 1 格血量，答錯任何一題立即判敗
  battle.maxPlayerHp = mode === 'abyss_death' ? 1 : 100;
  battle.playerHp = battle.maxPlayerHp;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;
  battle.combo = 0;
  battle.correctCount = 0;
  battle.answeredCount = 0;
  battle.mistakes = [];
  battle.locked = false;

  el.battleArena.classList.toggle('arena-hidden', Boolean(gym.isHidden));
  renderPlayerToCanvas(el.playerCanvas, 8);
  renderCompanionToCanvas(el.companionCanvas, battle.activeElement);
  el.elementPickerStrip.classList.add('hidden');
  el.modalExplanation.classList.add('hidden');

  showScreen('battle');
  if (mode === 'abyss_chaos') {
    startBattleTimer(90);
  }
  loadStageEnemy(false);
  renderCurrentQuestion();
}

function getCurrentStage() {
  return battle.runStages[battle.stageIndex];
}

function getCurrentQuestion() {
  const stage = getCurrentStage();
  return stage.questions[battle.questionIndexInStage];
}

function loadStageEnemy(playEvolutionAnim = false) {
  const stage = getCurrentStage();
  const enemy = stage.enemy;
  const spriteGymId = battle.gym.spriteGymId || battle.gym.gymId;
  const spirit = stage.spiritId
    ? SpriteEngine.getSpiritById(stage.spiritId)
    : SpriteEngine.getSpiritByGymStage(spriteGymId, stage.stage, battle.subMode);
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;
  battle.stageEarlyKoAwarded = false;

  el.enemyName.textContent = `${spirit.code} ${spirit.name}`;
  el.enemyLevel.textContent = `LV.${enemy.level}`;
  el.enemyElement.textContent = enemy.element;
  el.enemyElement.setAttribute('data-el', enemy.element);
  el.stageIndicator.textContent = `${spirit.role} ${battle.stageIndex + 1}/${battle.runStages.length}`;
  if (el.bossAceBadge) {
    el.bossAceBadge.classList.toggle('hidden', !stage.isBoss);
  }

  SpriteEngine.startIdleAnimation(el.enemyCanvas, spirit.id, { scale: 4 });

  el.enemySpriteBox.classList.remove('anim-enemy-faint', 'anim-evolve', 'anim-smoke-switch', 'boss-size', 'boss-aura', 'anim-glitch');
  el.enemySpriteBox.classList.toggle('boss-size', Boolean(stage.isBoss));
  el.enemySpriteBox.classList.toggle('boss-aura', Boolean(stage.isBoss));
  el.enemySpriteBox.classList.toggle('anim-glitch', Boolean(battle.gym.isHidden));
  el.enemySpriteBox.classList.add('enemy-idle');

  if (playEvolutionAnim) {
    audio.playEvolve();
    if (battle.mode === 'abyss_chaos') {
      triggerTempClass(el.enemySpriteBox, 'anim-smoke-switch', 600);
    } else {
      triggerTempClass(el.enemySpriteBox, 'anim-evolve', 1220);
    }
  }

  // 第 3 關館主 BOSS 或單元十三隱藏道館切換至終極 BOSS 戰鬥曲
  const useBossTrack = Boolean(stage.isBoss || battle.gym.isHidden);
  audio.setBgmTrack(useBossTrack ? 'boss' : 'battle');

  updateHpBar(el.enemyHpBar, battle.enemyHp);
  updatePlayerStatusUI();
}

function updateHpBar(barEl, percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  barEl.style.width = `${clamped}%`;
  barEl.parentElement.setAttribute('aria-valuenow', String(clamped));
  barEl.classList.remove('hp-high', 'hp-mid', 'hp-low');
  if (clamped > 50) {
    barEl.classList.add('hp-high');
  } else if (clamped > 25) {
    barEl.classList.add('hp-mid');
  } else {
    barEl.classList.add('hp-low');
  }
}

function updatePlayerElementUI() {
  const stage = getCurrentStage();
  if (!stage) return;

  el.playerElementBadge.textContent = battle.activeElement;
  el.playerElementBadge.setAttribute('data-el', battle.activeElement);
  renderCompanionToCanvas(el.companionCanvas, battle.activeElement);

  const eff = getTypeEffectiveness(battle.activeElement, stage.enemy.element, battle.combo);
  el.elementMatchupPill.textContent = eff.shortBadge;
  el.elementMatchupPill.classList.remove('matchup-super', 'matchup-weak');
  if (eff.kind === 'super' || eff.kind === 'resonance') {
    el.elementMatchupPill.classList.add('matchup-super');
  } else if (eff.kind === 'weak') {
    el.elementMatchupPill.classList.add('matchup-weak');
  }
}

function renderElementPickerStrip() {
  const unlockedEls = getUnlockedElements();
  el.elementPickerStrip.innerHTML = unlockedEls
    .map(
      (elName) => `
      <button
        type="button"
        class="el-pick-chip type-badge ${elName === battle.activeElement ? 'is-active' : ''}"
        data-el="${escapeHtml(elName)}"
        data-pick-el="${escapeHtml(elName)}"
      >${escapeHtml(elName)}</button>
    `
    )
    .join('');

  el.elementPickerStrip.querySelectorAll('.el-pick-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playClick();
      battle.activeElement = btn.dataset.pickEl;
      progress.activeElement = battle.activeElement;
      saveProgress();
      el.elementPickerStrip.classList.add('hidden');
      updatePlayerElementUI();
    });
  });
}

function updatePlayerStatusUI() {
  updateHpBar(el.playerHpBar, (battle.playerHp / battle.maxPlayerHp) * 100);
  el.playerHpText.textContent = `${battle.playerHp} / ${battle.maxPlayerHp}`;
  el.comboBadge.textContent = `COMBO ${battle.combo}`;
  el.questionProgress.textContent = `題目 ${Math.min(battle.globalQuestionIndex + 1, battle.totalQuestions)} / ${battle.totalQuestions}`;

  el.masteryStarsChip.classList.toggle('hidden', battle.masteryStars === 0);
  if (battle.masteryStars > 0) {
    el.masteryStarsChip.textContent = `★ ${battle.masteryStars}`;
  }

  updatePlayerElementUI();

  const isDeathMode = battle.mode === 'death';
  const showHealBar = battle.mode === 'drill' || isDeathMode;
  el.healActionRow.classList.toggle('hidden', !showHealBar);
  if (showHealBar) {
    el.btnUsePotion.classList.toggle('hidden', isDeathMode);
    if (el.deathPotionBadge) {
      el.deathPotionBadge.classList.toggle('hidden', !isDeathMode);
    }
    if (isDeathMode) {
      if (el.deathPotionCount) {
        el.deathPotionCount.textContent = `x${battle.potions}`;
      }
    } else {
      el.potionCount.textContent = `x${battle.potions}`;
      el.btnUsePotion.disabled =
        battle.potions <= 0 || battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp;
    }
  }
}

function healPlayer(amount) {
  const before = battle.playerHp;
  battle.playerHp = Math.min(battle.maxPlayerHp, battle.playerHp + amount);
  const gained = battle.playerHp - before;
  if (gained > 0) {
    audio.playHeal();
    triggerTempClass(el.playerSpriteBox, 'anim-player-heal', 580);
    updatePlayerStatusUI();
  }
  return gained;
}

function handleUsePotion() {
  if (battle.mode !== 'drill' || battle.potions <= 0) return;
  if (battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp) return;
  battle.potions--;
  healPlayer(50);
}

function renderCurrentQuestion() {
  const q = getCurrentQuestion();
  battle.locked = false;

  el.questionTag.textContent = q.tag;
  el.correctFeedbackPanel.classList.add('hidden');
  el.optionsGrid.classList.remove('hidden');

  q.options.forEach((optText, idx) => {
    const btn = el.optionBtns[idx];
    btn.disabled = false;
    btn.classList.remove('is-correct', 'is-wrong');
    btn.querySelector('.move-text').innerHTML = formatRichText(optText);
  });

  updatePlayerStatusUI();
  startTypewriter(q.question);
}

function startTypewriter(text) {
  stopTypewriter();
  typewriterFullText = text;
  el.dialogText.textContent = '';
  el.typewriterHint.textContent = '點擊對話框即時顯示全文';

  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx += 3;
    el.dialogText.textContent = typewriterFullText.slice(0, idx);
    if (idx >= typewriterFullText.length) {
      finishTypewriter();
    }
  }, 20);
}

function finishTypewriter() {
  stopTypewriter();
  if (typewriterFullText) {
    el.dialogText.innerHTML = formatRichText(typewriterFullText);
  }
  el.typewriterHint.textContent = '請選擇下方招式作答';
}

function stopTypewriter() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = null;
  }
}

function triggerTempClass(node, className, durationMs = 460) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  setTimeout(() => node.classList.remove(className), durationMs);
}

function handleOptionSelect(selectedIndex) {
  if (battle.locked) return;
  battle.locked = true;
  finishTypewriter();
  el.elementPickerStrip.classList.add('hidden');

  const stage = getCurrentStage();
  const q = getCurrentQuestion();
  const isCorrect = selectedIndex === q.answerIndex;
  const expText = getExplanationText(q);
  battle.answeredCount++;

  el.optionBtns.forEach((btn) => {
    btn.disabled = true;
  });

  if (isCorrect) {
    battle.correctCount++;
    battle.stageCorrectCount++;
    battle.combo++;
    progress.totalCorrect = (progress.totalCorrect || 0) + 1;
    saveProgress();
    el.optionBtns[selectedIndex].classList.add('is-correct');

    // 計算九大屬性相剋傷害（含平衡保護：答完本關全題必可擊破，1.5x 提前擊破獎勵精通星）
    const eff = getTypeEffectiveness(battle.activeElement, stage.enemy.element, battle.combo);
    const totalStageQs = stage.questions.length;
    const baseDamage = 100 / totalStageQs;
    const rawDamage = Math.ceil(baseDamage * eff.multiplier);
    const isLastQuestionOfStage = battle.questionIndexInStage >= totalStageQs - 1;

    battle.enemyHp = Math.max(0, battle.enemyHp - rawDamage);
    if (isLastQuestionOfStage && battle.stageCorrectCount >= totalStageQs) {
      battle.enemyHp = 0;
    }

    let earnedStarNow = false;
    if (battle.enemyHp === 0 && !isLastQuestionOfStage && !battle.stageEarlyKoAwarded) {
      battle.stageEarlyKoAwarded = true;
      battle.masteryStars++;
      earnedStarNow = true;
    }

    // 播放 8-bit 音效＋Canvas 屬性粒子特效＋受擊動畫
    audio.playAttack();
    audio.playHit();
    if (eff.kind === 'super' || eff.kind === 'resonance') {
      audio.playSuperEffective();
    }
    playElementVfx(el.vfxCanvas, battle.activeElement);
    triggerTempClass(el.playerSpriteBox, 'anim-player-attack', 340);
    triggerTempClass(el.attackFlash, 'active', 380);
    triggerTempClass(el.enemyCanvas, 'anim-hit-flash', 170);

    updateHpBar(el.enemyHpBar, battle.enemyHp);
    updatePlayerStatusUI();

    let comboHealGained = 0;
    if (battle.mode === 'drill' && battle.combo > 0 && battle.combo % 3 === 0) {
      comboHealGained = healPlayer(25);
    }

    // 顯示屬性相剋回饋標題
    el.feedbackSuperLabel.textContent = eff.label;
    el.feedbackSuperLabel.classList.remove('is-super', 'is-weak');
    if (eff.kind === 'super' || eff.kind === 'resonance') {
      el.feedbackSuperLabel.classList.add('is-super');
    } else if (eff.kind === 'weak') {
      el.feedbackSuperLabel.classList.add('is-weak');
    }

    const notes = [];
    if (battle.combo >= 2) notes.push(`COMBO x${battle.combo}`);
    if (earnedStarNow) notes.push('★提前擊破 +1 精通星');
    if (comboHealGained > 0) notes.push(`💚回血 +${comboHealGained}HP`);
    el.correctComboNote.textContent = notes.join('・') || `${battle.activeElement}出招`;

    el.correctExplanation.textContent = expText;
    el.optionsGrid.classList.add('hidden');
    el.correctFeedbackPanel.classList.remove('hidden');
  } else {
    battle.combo = 0;
    battle.playerHp = Math.max(0, battle.playerHp - 25);
    el.optionBtns[selectedIndex].classList.add('is-wrong');
    el.optionBtns[q.answerIndex].classList.add('is-correct');

    battle.mistakes.push({
      tag: q.tag,
      question: q.question,
      userAnswer: `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`,
      correctAnswer: `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`,
      explanation: expText
    });

    let counterMsg =
      battle.mode === 'abyss_death'
        ? `💀 零容錯死亡模式！${stage.enemy.name}使出「${stage.enemy.attackName}」致命一擊，1 格血量歸零，挑戰失敗！`
        : `${stage.enemy.name}使出「${stage.enemy.attackName}」反擊！訓練家失去 25 HP。`;

    // 死亡模式：血量歸零時自動觸發 1 枝「文言傷藥」回復滿血（共 3 枝，不設其他補血）
    if (battle.mode === 'death' && battle.playerHp <= 0 && battle.potions > 0) {
      battle.potions--;
      battle.playerHp = battle.maxPlayerHp;
      audio.playHeal();
      triggerTempClass(el.playerSpriteBox, 'anim-player-heal', 580);
      counterMsg = `💀 ${stage.enemy.name}致命反擊！血量歸零瞬間自動觸發「文言傷藥」，HP 完全恢復（100 HP）！（剩餘文言傷藥：${battle.potions} 枝）`;
    } else if (battle.playerHp > 0 && battle.playerHp <= 25) {
      audio.playLowHpAlert();
    }

    audio.playWrong();
    triggerTempClass(el.battleArena, 'anim-screen-shake', 420);
    updatePlayerStatusUI();

    el.modalCounterText.textContent = counterMsg;
    el.modalUserAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`
    );
    el.modalCorrectAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`
    );
    el.modalExplanationText.textContent = expText;
    el.modalExplanation.classList.remove('hidden');
  }
}

function advanceBattle() {
  audio.playClick();

  if (battle.playerHp <= 0) {
    enterDefeatScreen();
    return;
  }

  const stage = getCurrentStage();
  battle.questionIndexInStage++;
  battle.globalQuestionIndex++;

  if (battle.questionIndexInStage < stage.questions.length) {
    renderCurrentQuestion();
    return;
  }

  battle.stageIndex++;
  battle.questionIndexInStage = 0;

  if (battle.stageIndex < battle.runStages.length) {
    // 播放敵方擊敗淡出動畫 → 進化切換至下一階段山海小精靈
    el.btnCorrectContinue.disabled = true;
    el.enemySpriteBox.classList.add('anim-enemy-faint');
    setTimeout(() => {
      el.btnCorrectContinue.disabled = false;
      if (battle.mode === 'drill' && battle.playerHp < battle.maxPlayerHp) {
        healPlayer(25);
      }
      loadStageEnemy(true);
      renderCurrentQuestion();
    }, 460);
  } else {
    el.enemySpriteBox.classList.add('anim-enemy-faint');
    setTimeout(() => enterCaptureScreen(), 460);
  }
}

// ==================== 畫面 C：收服山海小精靈與頒發徽章 ====================
function recordGymAccuracy(gymId, accuracy) {
  const prev = progress.bestAccuracyByGym[gymId];
  if (typeof prev !== 'number' || accuracy > prev) {
    progress.bestAccuracyByGym[gymId] = accuracy;
    saveProgress();
  }
}

function buildAndSaveDrillReport() {
  const gym = battle.gym;
  const answered = battle.answeredCount || battle.totalQuestions;
  const accuracy = answered > 0 ? Math.round((battle.correctCount / answered) * 100) : 0;
  const titleWithSec = battle.sectionLabel
    ? `${gym.title}（${battle.sectionLabel}）`
    : gym.title;
  const report = {
    gymId: gym.gymId,
    sectionLabel: battle.sectionLabel,
    title: titleWithSec,
    shortName: gym.shortName,
    author: gym.author,
    timestamp: new Date().toISOString(),
    correctCount: battle.correctCount,
    answeredCount: answered,
    totalQuestions: battle.totalQuestions,
    accuracy,
    mistakes: [...battle.mistakes]
  };
  activeReport = report;
  progress.lastFullDrillReport = report;
  saveProgress();
  return report;
}

function enterCaptureScreen() {
  stopBattleTimer();
  audio.playStageClear();
  const gym = battle.gym;
  const bossStage = gym.stages[gym.stages.length - 1];
  const accuracy = Math.round((battle.correctCount / battle.totalQuestions) * 100);
  recordGymAccuracy(gym.gymId, accuracy);

  if (battle.mode === 'drill' || battle.mode === 'abyss_chaos' || battle.mode === 'abyss_death') {
    const report = buildAndSaveDrillReport();
    el.btnCaptureReview.classList.remove('hidden');
    el.btnCaptureReview.textContent =
      report.mistakes.length > 0
        ? `📝 檢視錯題溫習報告（${report.mistakes.length} 題・可匯出文字／圖片）`
        : '🏆 檢視特訓滿分報告（可匯出文字／圖片）';
  } else {
    el.btnCaptureReview.classList.add('hidden');
  }

  el.captureTitle.textContent = `擊敗 ${bossStage.enemy.name}！`;
  if (bossStage.spiritId) {
    SpriteEngine.renderSprite(el.captureBossCanvas, bossStage.spiritId, { frame: 0, scale: 4 });
  } else {
    renderEnemyToCanvas(el.captureBossCanvas, gym.spriteGymId || gym.gymId, 3, 4, false, battle.subMode);
  }
  el.captureTargetSprite.classList.remove('absorbed');
  if (el.captureVortex) el.captureVortex.classList.add('hidden');
  el.captureBallWrap.innerHTML = getSpiritGourdSprite(false);
  el.captureBallWrap.className = 'capture-ball-wrap hidden';
  el.captureStars.classList.add('hidden');
  el.captureMessage.textContent =
    `「${bossStage.enemy.name}」已被削弱！點擊下方按鈕祭出「仙葫蘆」將其吸入收服，並解鎖「${gym.element}」出戰屬性！`;

  el.btnThrowBall.disabled = false;
  el.btnThrowBall.classList.remove('hidden');
  el.badgeAwardPanel.classList.add('hidden');
  el.captureSyncBox.classList.add('hidden');

  el.awardBadgeSprite.innerHTML = getBadgeSprite(gym.element, gym.badgeName);
  el.awardBadgeName.textContent = gym.badgeName;
  const starNote = battle.masteryStars > 0 ? `・精通星 ★×${battle.masteryStars}` : '';
  el.awardAccuracySummary.textContent = `《${gym.title}》答對 ${battle.correctCount} / ${battle.totalQuestions} 題（${accuracy}%${starNote}）`;

  // 只要完成對戰即先同步一次累積答對題數與答對率（收服後會再同步最新徽章數）
  syncScoreToLeaderboard(buildSyncPayload(gym)).catch(() => {});

  showScreen('capture');
}

function handleThrowSpiritBall() {
  const gym = battle.gym;
  const bossStage = gym.stages[2] || gym.stages[gym.stages.length - 1];
  el.btnThrowBall.disabled = true;
  el.btnThrowBall.classList.add('hidden');

  // 階段 1：祭出開啟的仙葫蘆，釋放靈氣漩渦將異獸吸入葫蘆口
  el.captureMessage.textContent = `祭出仙葫蘆！「${bossStage.enemy.name}」正化作靈光被吸入葫蘆之中……`;
  if (el.captureVortex) el.captureVortex.classList.remove('hidden');
  el.captureBallWrap.innerHTML = getSpiritGourdSprite(false);
  el.captureBallWrap.className = 'capture-ball-wrap sucking';
  el.captureTargetSprite.classList.add('absorbed');
  audio.playEvolve();

  // 階段 2：吸入完成，蓋上木塞封印震盪
  setTimeout(() => {
    if (el.captureVortex) el.captureVortex.classList.add('hidden');
    el.captureBallWrap.innerHTML = getSpiritGourdSprite(true);
    el.captureBallWrap.className = 'capture-ball-wrap shaking';
    el.captureMessage.textContent = '蓋上葫蘆塞！靈氣震盪收伏中……';

    audio.playBallShake(0.05);
    audio.playBallShake(0.5);
    audio.playBallShake(0.95);
  }, 850);

  // 階段 3：封印收服成功，頒發徽章並同步榮譽榜
  setTimeout(() => {
    el.captureBallWrap.classList.remove('shaking');
    el.captureBallWrap.classList.add('caught');
    el.captureStars.classList.remove('hidden');

    if (battle.mode === 'abyss_death') {
      progress.clearedDeath14 = true;
      progress.shinyUnlocked = true;
      el.captureMessage.textContent =
        '🔥 終極制霸！成功收服 #43 欽原・#44 蜚・#45 三足烏，獲頒「文淵狀元」赤金篆印並解鎖全 45 隻圖鑑【鎏金異色】！';
    } else if (battle.mode === 'abyss_chaos') {
      progress.clearedChaos14 = true;
      el.captureMessage.textContent =
        '✨ 限時制霸！成功於 90 秒內收服 #40 駁・#41 蠱雕・#42 鴸，全 3 隻大亂鬥異獸已收入圖鑑！';
    } else {
      el.captureMessage.textContent = `收服成功！《${gym.title}》3 隻《山海經》山海小精靈已收入仙葫蘆，並解鎖「${gym.element}」屬性之力！`;
    }

    const wasHiddenUnlocked = isHiddenGymUnlocked();
    if (!progress.clearedGyms.includes(gym.gymId)) {
      progress.clearedGyms.push(gym.gymId);
    }
    if (!wasHiddenUnlocked && isHiddenGymUnlocked()) {
      pendingUnlockCelebration = true;
    }
    saveProgress();

    audio.playVictoryFanfare();
    el.badgeAwardPanel.classList.remove('hidden');

    // 通關後自動同步戰績至榮譽榜
    triggerAutoSyncAfterClear(gym);
  }, 2200);
}

function getAverageBestAccuracy() {
  const scores = Object.values(progress.bestAccuracyByGym).filter((v) => typeof v === 'number');
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

function getLocalPlayerRecord() {
  const profile = loadStudentProfile();
  return {
    className: profile.className || '本機',
    studentNo: profile.studentNo || '--',
    name: profile.name || '文言訓練家',
    badges: countClearedMainGyms(),
    totalCorrect: progress.totalCorrect || 0,
    hiddenCleared: Boolean(hiddenGym && progress.clearedGyms.includes(hiddenGym.gymId)),
    avgAccuracy: getAverageBestAccuracy(),
    isLocalFallback: true
  };
}

function buildSyncPayload(gym = null) {
  const profile = loadStudentProfile();
  const googleAuth = loadGoogleAuth();
  const gymAccuracy = gym
    ? Math.round((battle.correctCount / Math.max(1, battle.totalQuestions)) * 100)
    : getAverageBestAccuracy();
  const clearedCount = countClearedMainGyms();
  const hiddenCleared = Boolean(hiddenGym && progress.clearedGyms.includes(hiddenGym.gymId));
  const avgAcc = getAverageBestAccuracy();
  const gymStatus = allGyms.map((g) => progress.clearedGyms.includes(g.gymId));
  const gymAccs = allGyms.map((g) => {
    const val = progress.bestAccuracyByGym[g.gymId];
    return typeof val === 'number' ? val : 0;
  });

  return {
    email: googleAuth.email || '',
    className: profile.className || '未填班別',
    classNo: String(profile.studentNo || '00').padStart(2, '0'),
    studentNo: profile.studentNo || '--',
    name: profile.name || '文言訓練家',
    clearedCount,
    badges: clearedCount,
    totalCorrect: progress.totalCorrect || 0,
    hiddenCleared,
    avgAcc,
    avgAccuracy: avgAcc,
    gymStatus,
    gymAccs,
    gymId: gym ? gym.gymId : '',
    gymTitle: gym ? gym.title : '',
    gymAccuracy
  };
}

async function triggerAutoSyncAfterClear(gym) {
  const payload = buildSyncPayload(gym);

  el.captureSyncBox.classList.remove('hidden');
  el.captureSyncMsg.textContent = '⏳ 正在同步戰績至榮譽榜…';

  const res = await syncScoreToLeaderboard(payload);
  if (res.ok && res.synced) {
    el.captureSyncMsg.textContent = '🏆 戰績已同步至榮譽榜！';
  } else if (res.reason === 'NO_API_URL') {
    el.captureSyncMsg.textContent = '📋 本機戰績已更新！（於 sync.js 填入 API_URL 即可同步雲端榜單）';
  } else if (res.reason === 'SERVER_ERROR') {
    el.captureSyncMsg.textContent = `⚠ 上傳失敗：${res.error || '請檢查學生姓名是否已填寫'}`;
  } else {
    el.captureSyncMsg.textContent = '📡 目前離線，已保存本機戰績（連線後可再同步）';
  }
}

// ==================== 彈窗 4：榮譽榜 ====================
let leaderboardScope = 'all'; // 'all' | 'class'

function getPixelTrophySvg(rank) {
  const colors = {
    1: { main: '#facc15', shine: '#fef9c3', shade: '#ca8a04' }, // 金盃
    2: { main: '#cbd5e1', shine: '#f8fafc', shade: '#64748b' }, // 銀盃
    3: { main: '#ea580c', shine: '#fdba74', shade: '#9a3412' }  // 銅盃
  }[rank];
  if (!colors) return '';
  return `<svg class="lb-trophy-svg" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-label="第 ${rank} 名獎盃" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="1" width="6" height="4" fill="${colors.main}"/>
    <rect x="3" y="1" width="2" height="3" fill="${colors.shine}"/>
    <rect x="1" y="2" width="1" height="2" fill="${colors.shade}"/>
    <rect x="8" y="2" width="1" height="2" fill="${colors.shade}"/>
    <rect x="3" y="5" width="4" height="1" fill="${colors.shade}"/>
    <rect x="4" y="6" width="2" height="2" fill="${colors.main}"/>
    <rect x="2" y="8" width="6" height="1" fill="#18202c"/>
  </svg>`;
}

function syncLeaderboardProfileUI() {
  const profile = loadStudentProfile();
  if (profile.className || profile.name) {
    const cls = profile.className || '未填班別';
    const no = profile.studentNo ? ` #${profile.studentNo}` : '';
    const nm = profile.name || '文言訓練家';
    el.lbProfileText.textContent = `目前玩家：${cls}${no}・${nm}`;
  } else {
    el.lbProfileText.textContent = '未設定學生資料（設定班別與姓名後可篩選本班並標記你）';
  }

  populateClassSelect(el.inpClass, profile.className);
  populateStudentNoSelect(el.inpNo, profile.studentNo);
  el.inpName.value = profile.name;
  validateProfileFormFields(
    el.inpClass,
    el.inpNo,
    el.inpName,
    el.lbProfileError,
    el.btnLbSaveProfile,
    false
  );

  el.lbTabClass.textContent = profile.className ? `🏫 本班 (${profile.className})` : '🏫 本班';
  el.lbTabAll.classList.toggle('active', leaderboardScope === 'all');
  el.lbTabAll.setAttribute('aria-selected', String(leaderboardScope === 'all'));
  el.lbTabClass.classList.toggle('active', leaderboardScope === 'class');
  el.lbTabClass.setAttribute('aria-selected', String(leaderboardScope === 'class'));
}

function isRowCurrentPlayer(row, profile) {
  if (row.isLocalFallback) return true;
  if (!profile.name && !profile.className) return false;
  const sameName = profile.name && row.name === profile.name;
  const sameClass = !profile.className || row.className === profile.className;
  const sameNo = !profile.studentNo || row.studentNo === profile.studentNo;
  return Boolean(sameName && sameClass && sameNo);
}

function renderLeaderboardRows(rows) {
  const profile = loadStudentProfile();
  const totalMain = Math.max(1, mainGyms.length || 12);

  if (!rows || rows.length === 0) {
    el.lbList.innerHTML = `<li class="lb-empty">目前暫無上榜紀錄，快去挑戰道館搶佔榜首！</li>`;
    return;
  }

  el.lbList.innerHTML = rows
    .map((row, idx) => {
      const rank = idx + 1;
      const isMe = isRowCurrentPlayer(row, profile);
      const rankHtml =
        rank <= 3
          ? `${getPixelTrophySvg(rank)}<span>${rank}</span>`
          : `<span>#${rank}</span>`;
      const clsNo = [row.className, row.studentNo && row.studentNo !== '--' ? `#${row.studentNo}` : '']
        .filter(Boolean)
        .join(' ');
      const crown = row.hiddenCleared ? ' 👑' : '';

      return `
        <li class="lb-row ${isMe ? 'lb-row-me' : ''}">
          <div class="lb-rank-cell">${rankHtml}</div>
          <div class="lb-student-cell">
            <span class="lb-student-name">
              ${escapeHtml(row.name)}${isMe ? '<span class="lb-me-tag">（你）</span>' : ''}
            </span>
            <span class="lb-student-meta">${escapeHtml(clsNo || '本機紀錄')}</span>
          </div>
          <div class="lb-badges-cell">${row.badges}/${totalMain}${crown}</div>
          <div class="lb-correct-cell">${row.totalCorrect || 0}題</div>
          <div class="lb-acc-cell">${row.avgAccuracy}%</div>
        </li>
      `;
    })
    .join('');
}

async function loadLeaderboardData() {
  syncLeaderboardProfileUI();
  const profile = loadStudentProfile();

  el.lbLoading.classList.remove('hidden');
  el.lbNotice.classList.add('hidden');
  el.lbList.innerHTML = '';

  const filterClass = leaderboardScope === 'class' ? profile.className : '';
  const res = await fetchLeaderboard({ className: filterClass });

  el.lbLoading.classList.add('hidden');

  if (res.ok) {
    if (leaderboardScope === 'class' && !profile.className) {
      el.lbNotice.textContent = '請先點擊上方「✎ 編輯資料」填入你的班別（如 4A），即可篩選本班排名。';
      el.lbNotice.classList.remove('hidden');
    }
    renderLeaderboardRows(res.rows);
    return;
  }

  // 離線或未設定 API_URL：顯示提示並降級顯示玩家本機紀錄
  if (res.reason === 'NO_API_URL') {
    el.lbNotice.textContent =
      '尚未於 sync.js 設定雲端 API_URL，目前為本機預覽模式，以下顯示你的本機戰績紀錄。';
  } else {
    el.lbNotice.textContent =
      '目前無法連線至排行榜伺服器（離線狀態），以下降級顯示你的本機戰績紀錄。';
  }
  el.lbNotice.classList.remove('hidden');
  renderLeaderboardRows([getLocalPlayerRecord()]);
}

function openLeaderboardModal(initialScope = null) {
  audio.playClick();
  if (initialScope) {
    leaderboardScope = initialScope;
  }
  el.lbProfileForm.classList.add('hidden');
  el.modalLeaderboard.classList.remove('hidden');
  loadLeaderboardData();
}

// ==================== 畫面 D：全 39 隻山海小精靈像素圖鑑＋老師預覽模式 ====================
function renderTeacherVfxLab() {
  el.teacherVfxLab.classList.toggle('hidden', !teacherPreviewMode);
  if (!teacherPreviewMode) return;

  el.teacherVfxButtons.innerHTML = ELEMENT_LIST.map(
    (elName) => `
      <button type="button" class="el-pick-chip type-badge" data-el="${escapeHtml(elName)}" data-vfx-el="${escapeHtml(elName)}">
        ✨ ${escapeHtml(elName)}
      </button>
    `
  ).join('');

  el.teacherVfxButtons.querySelectorAll('[data-vfx-el]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const elName = btn.dataset.vfxEl;
      audio.playAttack();
      audio.playSuperEffective();
      el.teacherVfxLabel.textContent = `正在播放：${elName} 8-bit 粒子招式特效`;
      playElementVfx(el.pokedexVfxCanvas, elName, {
        targetX: 280,
        targetY: 75,
        originX: 80,
        originY: 120
      });
    });
  });
}

function renderPokedex() {
  const caughtGymsCount = allGyms.filter((g) => progress.clearedGyms.includes(g.gymId)).length;
  const extraCaught = (progress.clearedChaos14 ? 3 : 0) + (progress.clearedDeath14 ? 3 : 0);
  const totalSpirits = allGyms.length * 3 + 6;
  const caughtSpirits = teacherPreviewMode ? totalSpirits : caughtGymsCount * 3 + extraCaught;
  el.pokedexCountPill.textContent = teacherPreviewMode
    ? `預覽模式 ${totalSpirits} / ${totalSpirits}`
    : `已收服 ${caughtSpirits} / ${totalSpirits}`;

  const canUseShiny = Boolean(progress.shinyUnlocked || teacherPreviewMode);
  if (el.btnToggleShiny) {
    el.btnToggleShiny.classList.toggle('hidden', !canUseShiny);
    const shinyOn = SpriteEngine.isShinyMode();
    el.btnToggleShiny.classList.toggle('is-active', shinyOn);
    el.btnToggleShiny.setAttribute('aria-pressed', String(shinyOn));
    el.btnToggleShiny.textContent = shinyOn ? '✨ 鎏金異色：開' : '✨ 鎏金異色：關';
  }

  renderTeacherVfxLab();

  el.pokedexList.innerHTML = '';

  allGyms.forEach((gym, idx) => {
    const unlocked = teacherPreviewMode || progress.clearedGyms.includes(gym.gymId);
    const dexNo = `No.${String(idx + 1).padStart(3, '0')}`;
    const bestAcc = progress.bestAccuracyByGym[gym.gymId];

    const card = document.createElement('article');
    card.className = `dex-gym-card pixel-box ${unlocked ? '' : 'locked'}`;
    card.dataset.dexGym = gym.gymId;

    const displayTitle =
      !unlocked && gym.isHidden && !isHiddenGymUnlocked()
        ? '？？？神秘隱藏道館'
        : `${gym.title}（${gym.author}）`;

    const secSummary = gym.sections.map((s) => `${s.name}（${s.count} 題）`).join('・');

    card.innerHTML = `
      <div class="dex-card-head">
        <div>
          <span class="pokedex-id pixel-num">${dexNo}・${getUnitLabel(gym.unit)}</span>
          <h3 class="dex-card-title">${escapeHtml(displayTitle)}</h3>
        </div>
        <div class="gym-card-meta">
          <span class="type-badge" data-el="${escapeHtml(gym.element)}">${escapeHtml(gym.element)}</span>
          <span class="${unlocked ? 'gym-acc-pill has-score' : 'stage-chip'}">${
            unlocked ? (typeof bestAcc === 'number' ? `最高 ${bestAcc}%` : teacherPreviewMode ? '預覽中' : '已收服') : '剪影未解鎖'
          }</span>
        </div>
      </div>
      <div class="pokedex-evo-row"></div>
      <p class="dex-sections-line">${
        unlocked
          ? `<strong>徽章：</strong>${escapeHtml(gym.badgeName)} ｜ <strong>分節（共 ${gym.totalQuestions} 題）：</strong>${escapeHtml(secSummary)}`
          : '通關本道館並以仙葫蘆吸入收服後，即可點亮全部 3 階段彩色像素圖鑑。'
      }</p>
    `;

    const evoRow = card.querySelector('.pokedex-evo-row');
    gym.stages.forEach((st, sIdx) => {
      if (sIdx > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'evo-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '▶';
        evoRow.appendChild(arrow);
      }

      const item = document.createElement('div');
      item.className = 'evo-item';

      const spirit = SpriteEngine.getSpiritByGymStage(gym.gymId, st.stage);
      const canvas = document.createElement('canvas');
      canvas.className = `dex-evo-canvas ${st.stage === 3 ? 'is-boss' : ''}`;
      canvas.dataset.spriteGym = gym.gymId;
      canvas.dataset.spriteStage = String(st.stage);
      canvas.dataset.spiritId = String(spirit.id);
      SpriteEngine.renderSprite(canvas, spirit.id, {
        frame: 0,
        silhouette: !unlocked,
        scale: 3
      });

      const label = document.createElement('span');
      label.textContent = unlocked
        ? `${spirit.code} ${spirit.name}（${spirit.role}）`
        : `${spirit.code} ？？？`;

      item.appendChild(canvas);
      item.appendChild(label);
      evoRow.appendChild(item);
    });

    // 收服後（或老師預覽模式下）顯示道館三隻《山海經》怪獸山海小精靈介紹
    if (unlocked) {
      const spiritDetails = document.createElement('details');
      spiritDetails.className = 'dex-study-details dex-spirit-details';
      if (caughtGymsCount <= 2 && !teacherPreviewMode) {
        spiritDetails.open = true;
      }

      const spiritSummary = document.createElement('summary');
      spiritSummary.className = 'dex-study-summary dex-spirit-summary';
      spiritSummary.textContent = '🐉 山海小精靈介紹（道館三隻《山海經》怪獸）';
      spiritDetails.appendChild(spiritSummary);

      const spiritBody = document.createElement('div');
      spiritBody.className = 'dex-study-body dex-spirit-list';

      gym.stages.forEach((st) => {
        const spirit = SpriteEngine.getSpiritByGymStage(gym.gymId, st.stage);
        const lore = SHANHAI_LORE[spirit.id];
        if (!lore) return;

        const item = document.createElement('div');
        item.className = `dex-spirit-item ${spirit.isBoss ? 'is-boss' : ''}`;

        const thumb = document.createElement('canvas');
        thumb.className = 'dex-spirit-thumb';
        SpriteEngine.renderSprite(thumb, spirit.id, {
          frame: 0,
          silhouette: false,
          scale: 2
        });

        const info = document.createElement('div');
        info.className = 'dex-spirit-info';
        info.innerHTML = `
          <div class="dex-spirit-head">
            <span class="dex-spirit-name">${escapeHtml(spirit.code)} ${escapeHtml(spirit.name)}</span>
            <span class="dex-spirit-role ${spirit.isBoss ? 'boss' : ''}">${spirit.isBoss ? '★ 道館王牌' : escapeHtml(spirit.role)}</span>
            <span class="dex-spirit-source">${escapeHtml(lore.source)}</span>
          </div>
          <p class="dex-spirit-desc"><strong>外觀特徵：</strong>${escapeHtml(lore.appearance)}</p>
          <p class="dex-spirit-desc"><strong>山海傳說：</strong>${escapeHtml(lore.myth)}</p>
          <p class="dex-spirit-theme"><strong>課文意象：</strong>${escapeHtml(lore.themeLink)}</p>
        `;

        item.appendChild(thumb);
        item.appendChild(info);
        spiritBody.appendChild(item);
      });

      spiritDetails.appendChild(spiritBody);
      card.appendChild(spiritDetails);
    }

    // 收服後（或老師預覽模式下）顯示完整的 DSE 課文總結精讀
    const note = POKEDEX_NOTES[gym.gymId];
    if (unlocked && note) {
      const details = document.createElement('details');
      details.className = 'dex-study-details';
      if (caughtGymsCount <= 2 && !teacherPreviewMode) {
        details.open = true;
      }
      details.innerHTML = `
        <summary class="dex-study-summary">📖 課文總結精讀（出處・主旨・結構・手法・名句）</summary>
        <div class="dex-study-body">
          <div class="dex-study-block">
            <h4>◆ 出處與篇旨</h4>
            <p><strong>出處：</strong>${escapeHtml(note.source)}</p>
            <p>${escapeHtml(note.thesis)}</p>
          </div>
          <div class="dex-study-block">
            <h4>◆ 文章結構脈絡</h4>
            <p>${escapeHtml(note.structure)}</p>
          </div>
          <div class="dex-study-block">
            <h4>◆ 必背寫作／論證手法</h4>
            <ul>${note.techniques.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
          </div>
          <div class="dex-study-block">
            <h4>◆ 必考名句精華</h4>
            <ul class="dex-quote-pills">${note.quotes.map((q) => `<li>「${escapeHtml(q)}」</li>`).join('')}</ul>
          </div>
        </div>
      `;
      card.appendChild(details);
    }

    el.pokedexList.appendChild(card);
  });

  // ==================== No.014・第 14 隱藏道館《山海終極試煉》（#40–#45） ====================
  const chaosUnlocked = teacherPreviewMode || progress.clearedChaos14;
  const deathUnlocked = teacherPreviewMode || progress.clearedDeath14;
  const card14 = document.createElement('article');
  card14.className = `dex-gym-card pixel-box ${chaosUnlocked || deathUnlocked ? '' : 'locked'}`;
  card14.dataset.dexGym = 'hidden_abyss';

  card14.innerHTML = `
    <div class="dex-card-head">
      <div>
        <span class="pokedex-id pixel-num">No.014・第 14 隱藏道館</span>
        <h3 class="dex-card-title">山海終極試煉（大亂鬥 #40–#42・死亡模式 #43–#45）</h3>
      </div>
      <div class="gym-card-meta">
        <span class="type-badge" data-el="傳說系">傳說系</span>
        <span class="${deathUnlocked ? 'gym-acc-pill has-score' : 'stage-chip'}">${
          deathUnlocked ? '文淵狀元制霸' : chaosUnlocked ? '大亂鬥已收服' : '剪影未解鎖'
        }</span>
      </div>
    </div>
    <div class="pokedex-evo-row" id="dex-abyss-chaos-row"></div>
    <div class="pokedex-evo-row" id="dex-abyss-death-row"></div>
    <p class="dex-sections-line">${
      deathUnlocked
        ? '<strong>榮譽：</strong>「文淵狀元」赤金篆印 ｜ 已解鎖全 45 隻【鎏金異色】限定配色！'
        : '通關「跨篇章大亂鬥（90 秒）」收服 #40–#42；零失誤通關「死亡模式（1 格血）」收服 #43–#45 並解鎖【鎏金異色】！'
    }</p>
  `;

  const renderRow14 = (container, ids, rowUnlocked) => {
    ids.forEach((id, sIdx) => {
      if (sIdx > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'evo-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '▶';
        container.appendChild(arrow);
      }
      const sp = SpriteEngine.getSpiritById(id);
      const item = document.createElement('div');
      item.className = 'evo-item';
      const canvas = document.createElement('canvas');
      canvas.className = `dex-evo-canvas ${sp.isBoss ? 'is-boss' : ''}`;
      canvas.dataset.spiritId = String(sp.id);
      SpriteEngine.renderSprite(canvas, sp.id, {
        frame: 0,
        silhouette: !rowUnlocked,
        scale: 3
      });
      const label = document.createElement('span');
      label.textContent = rowUnlocked
        ? `${sp.code} ${sp.name}（${sp.role}）`
        : `${sp.code} ？？？`;
      item.appendChild(canvas);
      item.appendChild(label);
      container.appendChild(item);
    });
  };

  renderRow14(card14.querySelector('#dex-abyss-chaos-row'), [40, 41, 42], chaosUnlocked);
  renderRow14(card14.querySelector('#dex-abyss-death-row'), [43, 44, 45], deathUnlocked);

  if (chaosUnlocked || deathUnlocked) {
    const loreDetails = document.createElement('details');
    loreDetails.className = 'dex-study-details dex-spirit-details';
    const sum = document.createElement('summary');
    sum.className = 'dex-study-summary dex-spirit-summary';
    sum.textContent = '🐉 山海小精靈介紹（道館 14・六隻終極試煉異獸）';
    loreDetails.appendChild(sum);

    const listBody = document.createElement('div');
    listBody.className = 'dex-study-body dex-spirit-list';
    const visibleIds = [
      ...(chaosUnlocked ? [40, 41, 42] : []),
      ...(deathUnlocked ? [43, 44, 45] : [])
    ];
    visibleIds.forEach((id) => {
      const sp = SpriteEngine.getSpiritById(id);
      const lore = SHANHAI_LORE[id];
      if (!lore) return;
      const item = document.createElement('div');
      item.className = `dex-spirit-item ${sp.isBoss ? 'is-boss' : ''}`;
      const thumb = document.createElement('canvas');
      thumb.className = 'dex-spirit-thumb';
      SpriteEngine.renderSprite(thumb, id, { frame: 0, silhouette: false, scale: 2 });
      const info = document.createElement('div');
      info.className = 'dex-spirit-info';
      info.innerHTML = `
        <div class="dex-spirit-head">
          <span class="dex-spirit-name">${escapeHtml(sp.code)} ${escapeHtml(sp.name)}</span>
          <span class="dex-spirit-role ${sp.isBoss ? 'boss' : ''}">${sp.isBoss ? '★ 終極王牌' : escapeHtml(sp.role)}</span>
          <span class="dex-spirit-source">${escapeHtml(lore.source)}</span>
        </div>
        <p class="dex-spirit-desc"><strong>外觀特徵：</strong>${escapeHtml(lore.appearance)}</p>
        <p class="dex-spirit-desc"><strong>山海傳說：</strong>${escapeHtml(lore.myth)}</p>
        <p class="dex-spirit-theme"><strong>課文意象：</strong>${escapeHtml(lore.themeLink)}</p>
      `;
      item.appendChild(thumb);
      item.appendChild(info);
      listBody.appendChild(item);
    });
    loreDetails.appendChild(listBody);
    card14.appendChild(loreDetails);
  }

  el.pokedexList.appendChild(card14);
}

// ==================== 畫面 E：眼前一黑與錯題回顧 ====================
function enterDefeatScreen() {
  audio.playDefeat();

  if (battle.answeredCount > 0 && battle.gym) {
    const accuracy = Math.round((battle.correctCount / battle.answeredCount) * 100);
    recordGymAccuracy(battle.gym.gymId, accuracy);
    if (battle.correctCount > 0) {
      syncScoreToLeaderboard(buildSyncPayload(battle.gym)).catch(() => {});
    }
  }

  if (battle.mode === 'drill' || battle.mode === 'death') {
    buildAndSaveDrillReport();
    el.btnDefeatReview.classList.remove('hidden');
  } else {
    el.btnDefeatReview.classList.add('hidden');
  }

  el.mistakeList.innerHTML = battle.mistakes
    .map(
      (m, idx) => `
      <li class="mistake-item">
        <div class="mistake-q">${idx + 1}. [${escapeHtml(m.tag)}] ${formatRichText(m.question)}</div>
        <div class="mistake-ans">正確答案：${formatRichText(m.correctAnswer)}</div>
        <div class="mistake-exp">解析：${escapeHtml(m.explanation)}</div>
      </li>
    `
    )
    .join('');

  showScreen('defeat');
}

// ==================== 畫面 F：全題庫特訓錯題溫習報告 ====================
function openReviewScreen(report) {
  if (!report) return;
  activeReport = report;
  el.exportStatusMsg.classList.add('hidden');
  el.exportStatusMsg.textContent = '';

  const d = new Date(report.timestamp);
  const dateLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  el.reviewTitle.textContent = `${report.title}・錯題溫習報告`;
  el.reviewSummary.textContent = `作答 ${report.answeredCount} 題・答對 ${report.correctCount} 題（${report.accuracy}%）｜共 ${report.mistakes.length} 題錯題｜${dateLabel}`;

  const isPerfect = report.mistakes.length === 0;
  el.reviewPerfectBox.classList.toggle('hidden', !isPerfect);
  el.reviewMistakeList.classList.toggle('hidden', isPerfect);

  if (!isPerfect) {
    el.reviewMistakeList.innerHTML = report.mistakes
      .map(
        (m, idx) => `
        <li class="review-mistake-card pixel-box">
          <span class="review-card-tag">錯題 ${idx + 1}・${escapeHtml(m.tag)}</span>
          <div class="review-card-q">${formatRichText(m.question)}</div>
          <div class="review-card-answers">
            <div><span class="ans-label ans-wrong">你的選擇：</span>${formatRichText(m.userAnswer)}</div>
            <div><span class="ans-label ans-right">正確答案：</span><strong>${formatRichText(m.correctAnswer)}</strong></div>
          </div>
          <div class="review-card-exp"><strong>【DSE 解析】</strong>${escapeHtml(m.explanation)}</div>
        </li>
      `
      )
      .join('');
  }

  showScreen('review');
}

function showExportStatus(msg) {
  el.exportStatusMsg.textContent = msg;
  el.exportStatusMsg.classList.remove('hidden');
}

// ==================== 事件綁定與初始化 ====================
function findGymById(gymId) {
  return allGyms.find((g) => g.gymId === gymId) || null;
}

function handleMapClick(e) {
  const challengeBtn = e.target.closest('.btn-gym-challenge');
  if (challengeBtn) {
    const gym = findGymById(challengeBtn.dataset.gymId);
    if (gym) startBattle(gym, 'challenge', null);
    return;
  }

  const drillBtn = e.target.closest('.btn-gym-drill');
  if (drillBtn) {
    const gym = findGymById(drillBtn.dataset.gymId);
    if (gym) openSectionPicker(gym);
  }
}

function bindEvents() {
  const menuButtons = [
    el.btnStartGame,
    el.btnTitlePokedex,
    el.btnTitleOptions
  ].filter(Boolean);
  let titleMenuIdx = 0;

  const setSelectedMenu = (idx) => {
    titleMenuIdx = (idx + menuButtons.length) % menuButtons.length;
    menuButtons.forEach((btn, i) => {
      btn.classList.toggle('is-selected', i === titleMenuIdx);
    });
  };

  const enterGameFromTitle = () => {
    audio.playStageClear();
    showScreen('home');
  };

  menuButtons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => setSelectedMenu(idx));
  });

  el.btnStartGame.addEventListener('click', enterGameFromTitle);
  el.btnTitlePokedex.addEventListener('click', () => {
    audio.playClick();
    showScreen('pokedex');
  });
  el.btnTitleOptions.addEventListener('click', () => {
    audio.toggleBgm();
    syncBgmButton();
  });

  const runTitleLiveValidation = () =>
    validateProfileFormFields(
      el.titleInpClass,
      el.titleInpNo,
      el.titleInpName,
      el.titleLoginError,
      el.btnTitleLoginSubmit,
      false
    );

  el.titleInpClass.addEventListener('change', runTitleLiveValidation);
  el.titleInpNo.addEventListener('change', runTitleLiveValidation);
  el.titleInpName.addEventListener('input', runTitleLiveValidation);

  el.titleLoginCard.addEventListener('submit', (e) => {
    e.preventDefault();
    const check = validateProfileFormFields(
      el.titleInpClass,
      el.titleInpNo,
      el.titleInpName,
      el.titleLoginError,
      el.btnTitleLoginSubmit,
      true
    );

    if (!check.ok) {
      audio.playWrong();
      if (check.field === 'className') el.titleInpClass.focus();
      else if (check.field === 'studentNo') el.titleInpNo.focus();
      else el.titleInpName.focus();
      return;
    }

    const saved = saveStudentProfile({
      className: check.className,
      studentNo: check.studentNo,
      name: check.name
    });
    if (!saved.ok) {
      audio.playWrong();
      el.titleLoginError.textContent = saved.error;
      el.titleLoginError.classList.remove('hidden');
      return;
    }
    el.titleLoginError.classList.add('hidden');
    syncTitleAuthUI(false);
    enterGameFromTitle();
  });

  el.btnTitleSwitchUser.addEventListener('click', () => {
    audio.playClick();
    syncTitleAuthUI(true);
    el.titleInpClass.focus();
  });

  window.addEventListener('keydown', (e) => {
    if (!el.screens.title.classList.contains('active')) return;
    if (!el.titleLoginCard.classList.contains('hidden')) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      audio.playClick();
      setSelectedMenu(titleMenuIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      audio.playClick();
      setSelectedMenu(titleMenuIdx - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      menuButtons[titleMenuIdx]?.click();
    }
  });

  el.btnBgm.addEventListener('click', () => {
    audio.toggleBgm();
    syncBgmButton();
  });

  el.btnMute.addEventListener('click', () => {
    audio.toggleMute();
    syncMuteButton();
  });

  el.btnBackHome.addEventListener('click', () => {
    audio.playClick();
    el.modalExplanation.classList.add('hidden');
    showScreen('home');
  });

  el.gymMapGrid.addEventListener('click', handleMapClick);
  el.hiddenGymSlot.addEventListener('click', handleMapClick);

  const handleAbyssSlotClick = (e) => {
    const tabBtn = e.target.closest('.abyss-mode-tab');
    if (tabBtn) {
      audio.playClick();
      activeAbyssTab = tabBtn.dataset.abyssTab === 'death' ? 'death' : 'chaos';
      renderHome();
      return;
    }
    const chaosBtn = e.target.closest('.btn-abyss-chaos');
    if (chaosBtn) {
      const abyssGym = buildAbyssGym('chaos');
      startBattle(abyssGym, 'abyss_chaos', '跨篇章大亂鬥');
      return;
    }
    const deathBtn = e.target.closest('.btn-abyss-death');
    if (deathBtn) {
      const abyssGym = buildAbyssGym('death');
      startBattle(abyssGym, 'abyss_death', '零容錯死亡模式');
    }
  };

  if (el.hiddenGym14TopSlot) {
    el.hiddenGym14TopSlot.addEventListener('click', handleAbyssSlotClick);
  }
  if (el.hiddenGym14Slot) {
    el.hiddenGym14Slot.addEventListener('click', handleAbyssSlotClick);
  }

  if (el.btnToggleShiny) {
    el.btnToggleShiny.addEventListener('click', () => {
      if (!progress.shinyUnlocked && !teacherPreviewMode) return;
      audio.playStageClear();
      const next = !SpriteEngine.isShinyMode();
      SpriteEngine.setShinyMode(next);
      progress.shinyEnabled = next;
      saveProgress();
      renderPokedex();
    });
  }

  if (el.btnGoogleSignout) {
    el.btnGoogleSignout.addEventListener('click', () => {
      audio.playClick();
      clearGoogleAuth();
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.disableAutoSelect();
        } catch {
          // ignore
        }
      }
      syncTitleAuthUI(false);
    });
  }

  el.btnOpenLeaderboard.addEventListener('click', () => {
    openLeaderboardModal('all');
  });

  el.btnCaptureLeaderboard.addEventListener('click', () => {
    openLeaderboardModal('all');
  });

  el.btnLbClose.addEventListener('click', () => {
    audio.playClick();
    el.modalLeaderboard.classList.add('hidden');
  });

  el.modalLeaderboard.addEventListener('click', (e) => {
    if (e.target === el.modalLeaderboard) {
      el.modalLeaderboard.classList.add('hidden');
    }
  });

  const runLbLiveValidation = () =>
    validateProfileFormFields(
      el.inpClass,
      el.inpNo,
      el.inpName,
      el.lbProfileError,
      el.btnLbSaveProfile,
      false
    );

  el.inpClass.addEventListener('change', runLbLiveValidation);
  el.inpNo.addEventListener('change', runLbLiveValidation);
  el.inpName.addEventListener('input', runLbLiveValidation);

  el.btnLbEditProfile.addEventListener('click', () => {
    audio.playClick();
    const willShow = el.lbProfileForm.classList.contains('hidden');
    el.lbProfileForm.classList.toggle('hidden');
    if (willShow) {
      runLbLiveValidation();
    } else {
      el.lbProfileError.classList.add('hidden');
    }
  });

  el.lbProfileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const check = validateProfileFormFields(
      el.inpClass,
      el.inpNo,
      el.inpName,
      el.lbProfileError,
      el.btnLbSaveProfile,
      true
    );
    if (!check.ok) {
      audio.playWrong();
      if (check.field === 'className') el.inpClass.focus();
      else if (check.field === 'studentNo') el.inpNo.focus();
      else el.inpName.focus();
      return;
    }

    const saved = saveStudentProfile({
      className: check.className,
      studentNo: check.studentNo,
      name: check.name
    });
    if (!saved.ok) {
      audio.playWrong();
      el.lbProfileError.textContent = saved.error;
      el.lbProfileError.classList.remove('hidden');
      return;
    }

    audio.playClick();
    el.lbProfileError.classList.add('hidden');
    el.lbProfileForm.classList.add('hidden');
    loadLeaderboardData();
  });

  el.lbTabAll.addEventListener('click', () => {
    audio.playClick();
    leaderboardScope = 'all';
    loadLeaderboardData();
  });

  el.lbTabClass.addEventListener('click', () => {
    audio.playClick();
    leaderboardScope = 'class';
    loadLeaderboardData();
  });

  el.btnLbSyncNow.addEventListener('click', async () => {
    audio.playClick();
    el.btnLbSyncNow.disabled = true;
    el.lbNotice.textContent = '⏳ 正在將本機戰績上傳至榮譽榜…';
    el.lbNotice.classList.remove('hidden');
    const res = await syncScoreToLeaderboard(buildSyncPayload(null));
    el.btnLbSyncNow.disabled = false;
    if (res.ok && res.synced) {
      await loadLeaderboardData();
      el.lbNotice.textContent = '✓ 已成功上傳你的最新本機戰績至榮譽榜！';
      el.lbNotice.classList.remove('hidden');
    } else {
      el.lbNotice.textContent = `⚠ 上傳失敗（${res.error || '請確認已連線及已填寫姓名'}）`;
      el.lbNotice.classList.remove('hidden');
    }
  });

  el.btnLbRefresh.addEventListener('click', () => {
    audio.playClick();
    loadLeaderboardData();
  });

  el.btnOpenPokedex.addEventListener('click', () => {
    audio.playClick();
    showScreen('pokedex');
  });

  // 圖鑑標題連點 5 下開啟「老師預覽模式」
  el.pokedexSecretTitle.addEventListener('click', () => {
    secretTapCount++;
    clearTimeout(secretTapTimer);
    secretTapTimer = setTimeout(() => {
      secretTapCount = 0;
    }, 2500);

    if (secretTapCount >= 5) {
      secretTapCount = 0;
      teacherPreviewMode = !teacherPreviewMode;
      audio.playStageClear();
      renderPokedex();
    }
  });

  el.btnExitTeacher.addEventListener('click', () => {
    audio.playClick();
    teacherPreviewMode = false;
    renderPokedex();
  });

  // 戰鬥中切換出戰屬性
  el.btnSwitchElement.addEventListener('click', () => {
    audio.playClick();
    const willOpen = el.elementPickerStrip.classList.contains('hidden');
    if (willOpen) {
      renderElementPickerStrip();
    }
    el.elementPickerStrip.classList.toggle('hidden');
  });

  el.btnOpenLastReport.addEventListener('click', () => {
    audio.playClick();
    if (progress.lastFullDrillReport) {
      openReviewScreen(progress.lastFullDrillReport);
    }
  });

  el.btnResetProgress.addEventListener('click', () => {
    audio.playClick();
    if (el.btnResetProgress.dataset.armed !== 'true') {
      el.btnResetProgress.dataset.armed = 'true';
      el.btnResetProgress.textContent = '⚠ 確定重置？再按一次清除';
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        el.btnResetProgress.dataset.armed = 'false';
        el.btnResetProgress.textContent = '↺ 重置進度';
      }, 3200);
      return;
    }

    progress = defaultProgress();
    activeReport = null;
    pendingUnlockCelebration = false;
    saveProgress();
    renderHome();
  });

  el.btnPickerClose.addEventListener('click', () => {
    audio.playClick();
    el.modalSectionPicker.classList.add('hidden');
  });
  el.modalSectionPicker.addEventListener('click', (e) => {
    if (e.target === el.modalSectionPicker) {
      el.modalSectionPicker.classList.add('hidden');
    }
  });

  el.btnUnlockOk.addEventListener('click', () => {
    audio.playClick();
    el.modalHiddenUnlock.classList.add('hidden');
    el.hiddenGymSlot.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  el.dialogBox.addEventListener('click', () => {
    if (typewriterTimer) {
      finishTypewriter();
    }
  });

  el.optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      handleOptionSelect(Number(btn.dataset.index));
    });
  });

  el.btnCorrectContinue.addEventListener('click', advanceBattle);

  el.btnModalContinue.addEventListener('click', () => {
    el.modalExplanation.classList.add('hidden');
    advanceBattle();
  });

  el.btnThrowBall.addEventListener('click', handleThrowSpiritBall);
  el.btnUsePotion.addEventListener('click', handleUsePotion);

  el.btnRetryGym.addEventListener('click', () => {
    if (battle.gym) {
      startBattle(battle.gym, battle.mode, battle.sectionLabel);
    }
  });

  el.btnCaptureReview.addEventListener('click', () => {
    audio.playClick();
    openReviewScreen(activeReport || progress.lastFullDrillReport);
  });

  el.btnDefeatReview.addEventListener('click', () => {
    audio.playClick();
    openReviewScreen(activeReport || progress.lastFullDrillReport);
  });

  el.btnExportTxt.addEventListener('click', () => {
    audio.playClick();
    if (!activeReport) return;
    const filename = exportMistakesAsTxt(activeReport);
    showExportStatus(`✓ 已匯出文字檔：${filename}`);
  });

  el.btnExportPng.addEventListener('click', async () => {
    audio.playClick();
    if (!activeReport) return;
    el.btnExportPng.disabled = true;
    showExportStatus('⏳ 正在繪製高解析度溫習卡圖片……');
    try {
      const { filename } = await exportMistakesAsPng(activeReport);
      showExportStatus(`✓ 已匯出溫習圖片：${filename}`);
    } finally {
      el.btnExportPng.disabled = false;
    }
  });

  el.btnReviewRetry.addEventListener('click', () => {
    const targetGym = findGymById(activeReport?.gymId) || battle.gym || mainGyms[0];
    if (targetGym) {
      startBattle(targetGym, 'drill', activeReport?.sectionLabel || null);
    }
  });

  el.btnReviewHome.addEventListener('click', () => {
    audio.playClick();
    showScreen('home');
  });

  el.btnCapturePokedex.addEventListener('click', () => {
    audio.playClick();
    showScreen('pokedex');
  });

  el.btnCaptureHome.addEventListener('click', () => {
    audio.playClick();
    showScreen('home');
  });

  el.btnDefeatHome.addEventListener('click', () => {
    audio.playClick();
    showScreen('home');
  });
}

async function init() {
  syncMuteButton();
  bindEvents();

  try {
    const res = await fetch('./data/dse_chinese_gyms.json?v=17');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    worldData = await res.json();
    allGyms = (worldData.gyms || []).map(normalizeGym);
    mainGyms = allGyms.filter((g) => !g.isHidden);
    hiddenGym = allGyms.find((g) => g.isHidden) || null;
    renderHome();
    showScreen('title');
  } catch (err) {
    console.error('載入十二道館題庫失敗：', err);
    el.screens.home.innerHTML = `
      <div class="pixel-box">
        <h2>題庫載入失敗</h2>
        <p>無法讀取 <code>data/dse_chinese_gyms.json</code>。請透過本地伺服器開啟本頁。</p>
      </div>
    `;
  }
}

init();
