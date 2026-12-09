// app.js — 中文小精寶：DSE 十二道館＋隱藏冠軍道館（827 題）核心遊戲控制器

import { audio } from './audio.js';
import {
  getPlayerSprite,
  getEnemySprite,
  getSpiritBallSprite,
  getBadgeSprite
} from './sprites.js';
import { exportMistakesAsTxt, exportMistakesAsPng } from './export.js';

const PROGRESS_STORAGE_KEY = 'chinesemon_progress_v2';
const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const UNIT_NUM_ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三'];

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
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  gym: null,
  mode: 'challenge', // 'challenge' (動態抽題) | 'drill' (全題庫/分節特訓)
  sectionLabel: null,
  potions: 0,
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
  btnMute: document.getElementById('btn-mute'),
  muteIcon: document.getElementById('mute-icon'),
  muteText: document.getElementById('mute-text'),

  // 六個畫面
  screens: {
    home: document.getElementById('screen-home'),
    battle: document.getElementById('screen-battle'),
    capture: document.getElementById('screen-capture'),
    pokedex: document.getElementById('screen-pokedex'),
    defeat: document.getElementById('screen-defeat'),
    review: document.getElementById('screen-review')
  },

  // 主頁大地圖
  homePlayerSprite: document.getElementById('home-player-sprite'),
  homeEnemySprite: document.getElementById('home-enemy-sprite'),
  homeBadgeIcon: document.getElementById('home-badge-icon'),
  homeBadgeCount: document.getElementById('home-badge-count'),
  homeBestAccuracy: document.getElementById('home-best-accuracy'),
  homeBankInfo: document.getElementById('home-bank-info'),
  btnOpenPokedex: document.getElementById('btn-open-pokedex'),
  btnOpenLastReport: document.getElementById('btn-open-last-report'),
  btnResetProgress: document.getElementById('btn-reset-progress'),
  gymMapGrid: document.getElementById('gym-map-grid'),
  hiddenStatusHint: document.getElementById('hidden-status-hint'),
  hiddenGymSlot: document.getElementById('hidden-gym-slot'),

  // 戰鬥畫面
  battleArena: document.getElementById('battle-arena'),
  attackFlash: document.getElementById('attack-flash'),
  enemyName: document.getElementById('enemy-name'),
  enemyLevel: document.getElementById('enemy-level'),
  enemyElement: document.getElementById('enemy-element'),
  stageIndicator: document.getElementById('stage-indicator'),
  enemyHpBar: document.getElementById('enemy-hp-bar'),
  enemySpriteBox: document.getElementById('enemy-sprite-box'),
  playerSpriteBox: document.getElementById('player-sprite-box'),
  playerHpBar: document.getElementById('player-hp-bar'),
  playerHpText: document.getElementById('player-hp-text'),
  comboBadge: document.getElementById('combo-badge'),
  questionProgress: document.getElementById('question-progress'),
  healActionRow: document.getElementById('heal-action-row'),
  btnUsePotion: document.getElementById('btn-use-potion'),
  potionCount: document.getElementById('potion-count'),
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
  correctComboNote: document.getElementById('correct-combo-note'),
  correctExplanation: document.getElementById('correct-explanation'),
  btnCorrectContinue: document.getElementById('btn-correct-continue'),

  // 收服與徽章畫面
  captureTitle: document.getElementById('capture-title'),
  captureTargetSprite: document.getElementById('capture-target-sprite'),
  captureBallWrap: document.getElementById('capture-ball-wrap'),
  captureStars: document.getElementById('capture-stars'),
  captureMessage: document.getElementById('capture-message'),
  btnThrowBall: document.getElementById('btn-throw-ball'),
  badgeAwardPanel: document.getElementById('badge-award-panel'),
  awardBadgeSprite: document.getElementById('award-badge-sprite'),
  awardBadgeName: document.getElementById('award-badge-name'),
  awardAccuracySummary: document.getElementById('award-accuracy-summary'),
  btnCaptureReview: document.getElementById('btn-capture-review'),
  btnCapturePokedex: document.getElementById('btn-capture-pokedex'),
  btnCaptureHome: document.getElementById('btn-capture-home'),

  // 圖鑑畫面
  pokedexCountPill: document.getElementById('pokedex-count-pill'),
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
  btnUnlockOk: document.getElementById('btn-unlock-ok')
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

  // 依出現順序收集該道館的所有 section 及題數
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
    const spriteId = stageNum === 1 ? 'stage1' : stageNum === 2 ? 'stage2' : 'stage3';
    return {
      stage: stageNum,
      isBoss: stageNum === 3,
      enemy: {
        name: st.enemyName || `第 ${stageNum} 關文靈`,
        level: Number(st.level) || stageNum,
        element,
        spriteId,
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
  const newlyDrawnIds = [];

  const runStages = gym.stages.map((st) => {
    const stagePool = gym.questions.filter((q) => q.stage === st.stage);
    // 優先避開獨立出現的「承上題」以免語境斷裂
    const standalone = stagePool.filter((q) => !q.question.startsWith('承上題'));
    const basePool = standalone.length >= perStage ? standalone : stagePool;

    const unseen = basePool.filter((q) => !seenSet.has(q.id));
    let picked = [];

    if (unseen.length >= perStage) {
      picked = shuffleArray(unseen).slice(0, perStage);
    } else {
      // 未抽過的先全拿，其餘重置本關已抽紀錄後補滿，確保單場絕不重複
      picked = [...shuffleArray(unseen)];
      const pickedIds = new Set(picked.map((q) => q.id));
      const refillPool = basePool.filter((q) => !pickedIds.has(q.id));
      picked.push(...shuffleArray(refillPool).slice(0, perStage - picked.length));
      // 清除本關舊紀錄，下輪重新循環
      basePool.forEach((q) => seenSet.delete(q.id));
    }

    picked.forEach((q) => {
      seenSet.add(q.id);
      newlyDrawnIds.push(q.id);
    });

    return {
      ...st,
      questions: picked
    };
  });

  progress.seenQuestionIds[gym.gymId] = Array.from(seenSet);
  saveProgress();
  return runStages.filter((s) => s.questions.length > 0);
}

// ==================== 分節 / 全題庫順序特訓組裝 ====================
function buildDrillStages(gym, sectionName = null) {
  const filtered = sectionName
    ? gym.questions.filter((q) => q.section === sectionName)
    : [...gym.questions];

  const grouped = gym.stages
    .map((st) => ({
      ...st,
      questions: filtered.filter((q) => q.stage === st.stage)
    }))
    .filter((st) => st.questions.length > 0);

  // 若某些章節題目未對應預設 stage，保底歸入第 1 關
  if (grouped.length === 0 && filtered.length > 0) {
    return [{ ...gym.stages[0], questions: filtered }];
  }
  return grouped;
}

// ==================== 本地存檔工具 ====================
function defaultProgress() {
  return {
    clearedGyms: [],
    bestAccuracyByGym: {},
    seenQuestionIds: {},
    hiddenUnlockedNotified: false,
    lastFullDrillReport: null
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      clearedGyms: Array.isArray(parsed.clearedGyms) ? parsed.clearedGyms : [],
      bestAccuracyByGym:
        parsed.bestAccuracyByGym && typeof parsed.bestAccuracyByGym === 'object'
          ? parsed.bestAccuracyByGym
          : {},
      seenQuestionIds:
        parsed.seenQuestionIds && typeof parsed.seenQuestionIds === 'object'
          ? parsed.seenQuestionIds
          : {},
      hiddenUnlockedNotified: Boolean(parsed.hiddenUnlockedNotified),
      lastFullDrillReport: parsed.lastFullDrillReport || null
    };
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

function countClearedMainGyms() {
  return mainGyms.filter((g) => progress.clearedGyms.includes(g.gymId)).length;
}

function isHiddenGymUnlocked() {
  return mainGyms.length > 0 && countClearedMainGyms() >= mainGyms.length;
}

// ==================== 畫面切換與頂部列 ====================
const SCREEN_LABELS = {
  home: '十二道館大地圖',
  battle: '道館對戰',
  capture: '收服文靈',
  pokedex: '文靈圖鑑',
  defeat: '挑戰結果',
  review: '錯題溫習報告'
};

function showScreen(name) {
  stopTypewriter();
  Object.entries(el.screens).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });

  if (name === 'battle' && battle.gym) {
    const modeTag = battle.mode === 'drill'
      ? (battle.sectionLabel ? `特訓・${battle.sectionLabel}` : '全題庫特訓')
      : '道館挑戰';
    el.topScreenLabel.textContent = `《${battle.gym.shortName}》${modeTag}`;
  } else {
    el.topScreenLabel.textContent = SCREEN_LABELS[name] || '中文小精寶';
  }

  el.btnBackHome.classList.toggle('hidden', name === 'home');

  if (name === 'home') {
    renderHome();
  } else if (name === 'pokedex') {
    renderPokedex();
  }
}

function syncMuteButton() {
  const muted = audio.isMuted();
  el.btnMute.setAttribute('aria-pressed', String(muted));
  el.muteIcon.textContent = muted ? '🔇' : '🔊';
  el.muteText.textContent = muted ? '已靜音' : '音效開';
}

// ==================== 畫面 A：十二道館大地圖渲染 ====================
function renderHome() {
  el.homePlayerSprite.innerHTML = getPlayerSprite();
  el.homeEnemySprite.innerHTML = getEnemySprite('stage3', '傳說系', '文言宗師像素圖');
  el.homeBadgeIcon.innerHTML = getBadgeSprite('傳說系', '總徽章圖示');

  const clearedMain = countClearedMainGyms();
  const totalMain = mainGyms.length;
  el.homeBadgeIcon.classList.toggle('locked', clearedMain === 0);
  el.homeBadgeCount.textContent = `${clearedMain} / ${totalMain}`;

  // 計算已挑戰道館的平均最高答對率
  const scores = Object.values(progress.bestAccuracyByGym).filter((v) => typeof v === 'number');
  if (scores.length > 0) {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    el.homeBestAccuracy.textContent = `${avg}%`;
  } else {
    el.homeBestAccuracy.textContent = '--%';
  }

  el.homeBankInfo.textContent = `收錄 ${totalMain} 篇指定範文＋隱藏跨篇章冠軍道館（共 ${worldData.totalQuestions} 題）`;

  const savedReport = progress.lastFullDrillReport;
  el.btnOpenLastReport.classList.toggle('hidden', !savedReport);
  if (savedReport) {
    el.btnOpenLastReport.textContent = `📝 上次特訓報告（${savedReport.mistakes.length} 錯題）`;
  }

  // 渲染 12 個主道館卡片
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

  // 渲染單元十三隱藏冠軍道館
  renderHiddenGymCard(clearedMain, totalMain);

  // 還原重置按鈕狀態
  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';

  // 若剛集齊 12 枚徽章且尚未播放解鎖慶祝特效，立即觸發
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
          <div class="hidden-silhouette">${getEnemySprite('stage3', '傳說系', '神秘隱藏冠軍剪影')}</div>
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
        <div class="hidden-boss-preview">${getEnemySprite('stage3', '傳說系', '隱藏冠軍・文言宗師')}</div>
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
}

function showHiddenUnlockModal() {
  el.unlockBossSprite.innerHTML = getEnemySprite('stage3', '傳說系', '隱藏冠軍・文言宗師');
  el.modalHiddenUnlock.classList.remove('hidden');
  audio.playVictoryFanfare();
}

// ==================== 分節刷題特訓選擇器 ====================
function openSectionPicker(gym) {
  audio.playClick();
  el.pickerTitle.textContent = `《${gym.shortName}》全題庫特訓・選擇刷題分節`;
  el.pickerButtons.innerHTML = `
    <button class="pixel-btn pixel-btn-primary" type="button" id="btn-pick-all-sections">
      📚 全部章節順序特訓（共 ${gym.totalQuestions} 題）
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

  el.pickerButtons.querySelectorAll('.picker-sec-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const secName = btn.dataset.section;
      el.modalSectionPicker.classList.add('hidden');
      startBattle(gym, 'drill', secName);
    });
  });

  el.modalSectionPicker.classList.remove('hidden');
}

// ==================== 畫面 B：回合制戰鬥 ====================
function startBattle(gym, mode = 'challenge', sectionLabel = null) {
  audio.playClick();
  battle.gym = gym;
  battle.mode = mode;
  battle.sectionLabel = sectionLabel;
  battle.potions = mode === 'drill' ? 3 : 0;
  battle.runStages =
    mode === 'drill' ? buildDrillStages(gym, sectionLabel) : buildChallengeStages(gym);
  battle.stageIndex = 0;
  battle.questionIndexInStage = 0;
  battle.globalQuestionIndex = 0;
  battle.totalQuestions = battle.runStages.reduce((sum, s) => sum + s.questions.length, 0);
  battle.playerHp = 100;
  battle.maxPlayerHp = 100;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;
  battle.combo = 0;
  battle.correctCount = 0;
  battle.answeredCount = 0;
  battle.mistakes = [];
  battle.locked = false;

  el.playerSpriteBox.innerHTML = getPlayerSprite();
  el.modalExplanation.classList.add('hidden');
  showScreen('battle');
  loadStageEnemy();
  renderCurrentQuestion();
}

function getCurrentStage() {
  return battle.runStages[battle.stageIndex];
}

function getCurrentQuestion() {
  const stage = getCurrentStage();
  return stage.questions[battle.questionIndexInStage];
}

function loadStageEnemy() {
  const stage = getCurrentStage();
  const enemy = stage.enemy;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;

  el.enemyName.textContent = enemy.name;
  el.enemyLevel.textContent = `LV.${enemy.level}`;
  el.enemyElement.textContent = enemy.element;
  el.enemyElement.setAttribute('data-el', enemy.element);
  el.stageIndicator.textContent = `第 ${battle.stageIndex + 1}/${battle.runStages.length} 關`;

  el.enemySpriteBox.innerHTML = getEnemySprite(enemy.spriteId, enemy.element, enemy.name);
  el.enemySpriteBox.classList.toggle('boss-size', Boolean(stage.isBoss));
  el.enemySpriteBox.classList.add('enemy-idle');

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

function updatePlayerStatusUI() {
  updateHpBar(el.playerHpBar, (battle.playerHp / battle.maxPlayerHp) * 100);
  el.playerHpText.textContent = `${battle.playerHp} / ${battle.maxPlayerHp}`;
  el.comboBadge.textContent = `COMBO ${battle.combo}`;
  el.questionProgress.textContent = `題目 ${Math.min(battle.globalQuestionIndex + 1, battle.totalQuestions)} / ${battle.totalQuestions}`;

  const showHealBar = battle.mode === 'drill';
  el.healActionRow.classList.toggle('hidden', !showHealBar);
  if (showHealBar) {
    el.potionCount.textContent = `x${battle.potions}`;
    el.btnUsePotion.disabled =
      battle.potions <= 0 || battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp;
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
    el.optionBtns[selectedIndex].classList.add('is-correct');

    const totalStageQs = stage.questions.length;
    const remaining = Math.max(0, totalStageQs - battle.stageCorrectCount);
    battle.enemyHp = Math.round((remaining / totalStageQs) * 100);

    audio.playAttack();
    audio.playHit();
    triggerTempClass(el.playerSpriteBox, 'anim-player-attack', 340);
    triggerTempClass(el.attackFlash, 'active', 380);
    triggerTempClass(el.enemySpriteBox, 'anim-enemy-hit', 460);

    updateHpBar(el.enemyHpBar, battle.enemyHp);
    updatePlayerStatusUI();

    let comboHealGained = 0;
    if (battle.mode === 'drill' && battle.combo > 0 && battle.combo % 3 === 0) {
      comboHealGained = healPlayer(25);
    }

    if (comboHealGained > 0) {
      el.correctComboNote.textContent = `COMBO x${battle.combo}・💚回血 +${comboHealGained} HP!`;
    } else {
      el.correctComboNote.textContent = battle.combo >= 2 ? `COMBO x${battle.combo}!` : '命中弱點！';
    }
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

    audio.playWrong();
    if (battle.playerHp > 0 && battle.playerHp <= 25) {
      audio.playLowHpAlert();
    }
    triggerTempClass(el.battleArena, 'anim-screen-shake', 420);
    updatePlayerStatusUI();

    el.modalCounterText.textContent = `${stage.enemy.name}使出「${stage.enemy.attackName}」反擊！訓練家失去 25 HP。`;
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
    audio.playStageClear();
    if (battle.mode === 'drill' && battle.playerHp < battle.maxPlayerHp) {
      healPlayer(25);
    }
    loadStageEnemy();
    renderCurrentQuestion();
  } else {
    enterCaptureScreen();
  }
}

// ==================== 畫面 C：收服文靈與頒發徽章 ====================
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
  audio.playStageClear();
  const gym = battle.gym;
  const bossStage = gym.stages[gym.stages.length - 1];
  const accuracy = Math.round((battle.correctCount / battle.totalQuestions) * 100);
  recordGymAccuracy(gym.gymId, accuracy);

  if (battle.mode === 'drill') {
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
  el.captureTargetSprite.innerHTML = getEnemySprite('stage3', gym.element, bossStage.enemy.name);
  el.captureTargetSprite.classList.remove('absorbed');
  el.captureBallWrap.innerHTML = getSpiritBallSprite();
  el.captureBallWrap.className = 'capture-ball-wrap hidden';
  el.captureStars.classList.add('hidden');
  el.captureMessage.textContent =
    `「${bossStage.enemy.name}」已被削弱！點擊下方按鈕投擲「文靈球」收服它，並領取「${gym.badgeName}」！`;

  el.btnThrowBall.disabled = false;
  el.btnThrowBall.classList.remove('hidden');
  el.badgeAwardPanel.classList.add('hidden');

  el.awardBadgeSprite.innerHTML = getBadgeSprite(gym.element, gym.badgeName);
  el.awardBadgeName.textContent = gym.badgeName;
  el.awardAccuracySummary.textContent = `《${gym.title}》答對 ${battle.correctCount} / ${battle.totalQuestions} 題（答對率 ${accuracy}%）`;

  showScreen('capture');
}

function handleThrowSpiritBall() {
  const gym = battle.gym;
  el.btnThrowBall.disabled = true;
  el.btnThrowBall.classList.add('hidden');
  el.captureMessage.textContent = '投擲文靈球！搖晃中……';

  el.captureTargetSprite.classList.add('absorbed');
  el.captureBallWrap.classList.remove('hidden');
  el.captureBallWrap.classList.add('shaking');

  audio.playBallShake(0.05);
  audio.playBallShake(0.6);
  audio.playBallShake(1.15);

  setTimeout(() => {
    el.captureBallWrap.classList.remove('shaking');
    el.captureBallWrap.classList.add('caught');
    el.captureStars.classList.remove('hidden');
    el.captureMessage.textContent = `太好了！成功收服《${gym.title}》守護文靈，並點亮「${gym.badgeName}」！`;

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
  }, 1700);
}

// ==================== 畫面 D：全十三道館文靈圖鑑 ====================
function renderPokedex() {
  const unlockedCount = allGyms.filter((g) => progress.clearedGyms.includes(g.gymId)).length;
  el.pokedexCountPill.textContent = `已收服 ${unlockedCount} / ${allGyms.length}`;

  el.pokedexList.innerHTML = allGyms
    .map((gym, idx) => {
      const unlocked = progress.clearedGyms.includes(gym.gymId);
      const dexNo = `No.${String(idx + 1).padStart(3, '0')}`;
      const bestAcc = progress.bestAccuracyByGym[gym.gymId];

      if (!unlocked) {
        const displayTitle = gym.isHidden && !isHiddenGymUnlocked() ? '？？？神秘隱藏道館' : gym.title;
        return `
          <article class="dex-gym-card locked pixel-box-sm">
            <div class="dex-card-head">
              <div>
                <span class="pokedex-id pixel-num">${dexNo}</span>
                <h3 class="dex-card-title">${escapeHtml(displayTitle)}</h3>
              </div>
              <span class="stage-chip">尚未收服</span>
            </div>
            <p class="dex-sections-line">通關本道館並投擲文靈球後，即可解鎖三階段進化圖鑑與詳細資料。</p>
          </article>
        `;
      }

      const secSummary = gym.sections.map((s) => `${s.name}（${s.count} 題）`).join('・');
      return `
        <article class="dex-gym-card pixel-box">
          <div class="dex-card-head">
            <div>
              <span class="pokedex-id pixel-num">${dexNo}・${getUnitLabel(gym.unit)}</span>
              <h3 class="dex-card-title">${escapeHtml(gym.title)}（${escapeHtml(gym.author)}）</h3>
            </div>
            <div class="gym-card-meta">
              <span class="type-badge" data-el="${escapeHtml(gym.element)}">${escapeHtml(gym.element)}</span>
              <span class="gym-acc-pill has-score">${typeof bestAcc === 'number' ? `最高 ${bestAcc}%` : '已通關'}</span>
            </div>
          </div>
          <div class="pokedex-evo-row">
            ${gym.stages
              .map(
                (st, sIdx) => `
                ${sIdx > 0 ? '<span class="evo-arrow" aria-hidden="true">▶</span>' : ''}
                <div class="evo-item">
                  <div class="evo-sprite">${getEnemySprite(st.enemy.spriteId, gym.element, st.enemy.name)}</div>
                  <span>Lv.${st.enemy.level} ${escapeHtml(st.enemy.name)}</span>
                </div>
              `
              )
              .join('')}
          </div>
          <p class="dex-sections-line"><strong>徽章：</strong>${escapeHtml(gym.badgeName)} ｜ <strong>題庫分節（共 ${gym.totalQuestions} 題）：</strong>${escapeHtml(secSummary)}</p>
        </article>
      `;
    })
    .join('');
}

// ==================== 畫面 E：眼前一黑與錯題回顧 ====================
function enterDefeatScreen() {
  audio.playDefeat();

  if (battle.answeredCount > 0 && battle.gym) {
    const accuracy = Math.round((battle.correctCount / battle.answeredCount) * 100);
    recordGymAccuracy(battle.gym.gymId, accuracy);
  }

  if (battle.mode === 'drill') {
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
  el.btnMute.addEventListener('click', () => {
    audio.toggleMute();
    syncMuteButton();
  });

  el.btnBackHome.addEventListener('click', () => {
    audio.playClick();
    el.modalExplanation.classList.add('hidden');
    showScreen('home');
  });

  // 大地圖及隱藏道館點擊委派
  el.gymMapGrid.addEventListener('click', handleMapClick);
  el.hiddenGymSlot.addEventListener('click', handleMapClick);

  el.btnOpenPokedex.addEventListener('click', () => {
    audio.playClick();
    showScreen('pokedex');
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

  // 分節選擇器彈窗關閉
  el.btnPickerClose.addEventListener('click', () => {
    audio.playClick();
    el.modalSectionPicker.classList.add('hidden');
  });
  el.modalSectionPicker.addEventListener('click', (e) => {
    if (e.target === el.modalSectionPicker) {
      el.modalSectionPicker.classList.add('hidden');
    }
  });

  // 隱藏道館解鎖彈窗關閉並捲動至隱藏道館
  el.btnUnlockOk.addEventListener('click', () => {
    audio.playClick();
    el.modalHiddenUnlock.classList.add('hidden');
    el.hiddenGymSlot.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // 戰鬥互動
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

  // 敗北／收服／報告畫面導航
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
    const res = await fetch('./data/dse_chinese_gyms.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    worldData = await res.json();
    allGyms = (worldData.gyms || []).map(normalizeGym);
    mainGyms = allGyms.filter((g) => !g.isHidden);
    hiddenGym = allGyms.find((g) => g.isHidden) || null;
    renderHome();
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
