// app.js — 中文小精寶核心遊戲狀態機與控制器（ES Module）

import { audio } from './audio.js';
import {
  getPlayerSprite,
  getEnemySprite,
  getSpiritBallSprite,
  getBadgeSprite
} from './sprites.js';

const PROGRESS_STORAGE_KEY = 'chinesemon_progress_v1';
const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const TOTAL_GYMS = 12;
const QUICK_MODE_PER_STAGE = 3;

const STAGE_VISUAL_META = {
  1: { spriteId: 'stage1', attackName: '蓼藍染葉', isBoss: false },
  2: { spriteId: 'stage2', attackName: '寒冰凝氣', isBoss: false },
  3: { spriteId: 'stage3', attackName: '積土成山壓頂', isBoss: true }
};

// 全域狀態
let gymData = null;
let selectedMode = 'quick'; // 'quick' (9 題隨機) | 'all' (58 題順序)
let progress = loadProgress();
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  mode: 'quick',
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

  // 五個畫面
  screens: {
    home: document.getElementById('screen-home'),
    battle: document.getElementById('screen-battle'),
    capture: document.getElementById('screen-capture'),
    pokedex: document.getElementById('screen-pokedex'),
    defeat: document.getElementById('screen-defeat')
  },

  // 主頁
  homePlayerSprite: document.getElementById('home-player-sprite'),
  homeEnemySprite: document.getElementById('home-enemy-sprite'),
  homeBadgeIcon: document.getElementById('home-badge-icon'),
  homeBadgeCount: document.getElementById('home-badge-count'),
  homeBestAccuracy: document.getElementById('home-best-accuracy'),
  homeBankInfo: document.getElementById('home-bank-info'),
  modeQuick: document.getElementById('mode-quick'),
  modeAll: document.getElementById('mode-all'),
  btnEnterGym: document.getElementById('btn-enter-gym'),
  btnOpenPokedex: document.getElementById('btn-open-pokedex'),
  btnResetProgress: document.getElementById('btn-reset-progress'),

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
  btnCapturePokedex: document.getElementById('btn-capture-pokedex'),
  btnCaptureHome: document.getElementById('btn-capture-home'),

  // 圖鑑畫面
  pokedexStatusPill: document.getElementById('pokedex-status-pill'),
  pokedexLocked: document.getElementById('pokedex-locked'),
  pokedexSilhouette: document.getElementById('pokedex-silhouette'),
  btnPokedexGoGym: document.getElementById('btn-pokedex-go-gym'),
  pokedexUnlocked: document.getElementById('pokedex-unlocked'),
  dexSprite1: document.getElementById('dex-sprite-1'),
  dexSprite2: document.getElementById('dex-sprite-2'),
  dexSprite3: document.getElementById('dex-sprite-3'),
  dexTitle: document.getElementById('dex-title'),
  dexAuthor: document.getElementById('dex-author'),
  dexSource: document.getElementById('dex-source'),
  dexElement: document.getElementById('dex-element'),
  dexThesis: document.getElementById('dex-thesis'),
  dexStructureCard: document.getElementById('dex-structure-card'),
  dexStructure: document.getElementById('dex-structure'),
  dexRhetoricList: document.getElementById('dex-rhetoric-list'),
  dexQuotesList: document.getElementById('dex-quotes-list'),

  // 敗北畫面
  mistakeList: document.getElementById('mistake-list'),
  btnRetryGym: document.getElementById('btn-retry-gym'),
  btnDefeatHome: document.getElementById('btn-defeat-home'),

  // 答錯解析彈窗
  modalExplanation: document.getElementById('modal-explanation'),
  modalCounterText: document.getElementById('modal-counter-text'),
  modalUserAnswer: document.getElementById('modal-user-answer'),
  modalCorrectAnswer: document.getElementById('modal-correct-answer'),
  modalExplanationText: document.getElementById('modal-explanation-text'),
  btnModalContinue: document.getElementById('btn-modal-continue')
};

// ==================== 文字安全格式化（支援【關鍵字】高亮） ====================
function escapeHtml(str) {
  return String(str)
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

// ==================== 題庫標準化（兼容新舊 JSON 格式） ====================
function normalizeGymData(raw) {
  const gymId = raw.gymId || raw.id || 'quanxue';
  const elementType = raw.elementType || raw.element || '儒家系';
  const badgeName = raw.badgeName || raw.badge?.name || '勸學徽章';
  const badgeId = raw.badge?.id || `badge-${gymId}`;

  const allQuestions = Array.isArray(raw.questions) ? raw.questions : [];
  const stages = (raw.stages || []).map((st) => {
    const stageNum = st.stage;
    const visual = STAGE_VISUAL_META[stageNum] || STAGE_VISUAL_META[3];
    const stageQs = Array.isArray(st.questions)
      ? st.questions
      : allQuestions.filter((q) => q.stage === stageNum);

    const normalizedQs = stageQs.map((q) => {
      const optsArray = Array.isArray(q.options)
        ? q.options
        : OPTION_LABELS.map((key) => q.options?.[key] ?? '');
      const answerIndex =
        typeof q.answerIndex === 'number'
          ? q.answerIndex
          : Math.max(0, OPTION_LABELS.indexOf(String(q.answer || 'A').toUpperCase()));

      return {
        id: q.id,
        stage: stageNum,
        section: q.section || st.category || '',
        tag: q.tag || `第 ${stageNum} 關・${q.section || st.category || ''}`,
        question: q.question,
        options: optsArray,
        answerIndex,
        explanation: q.explanation || ''
      };
    });

    return {
      stage: stageNum,
      description: st.description || '',
      isBoss: Boolean(st.isBoss ?? visual.isBoss),
      enemy: {
        name: st.enemy?.name || st.enemyName || `第 ${stageNum} 關文靈`,
        level: st.enemy?.level || st.level || stageNum,
        element: st.enemy?.element || elementType,
        spriteId: st.enemy?.spriteId || visual.spriteId,
        attackName: st.enemy?.attackName || visual.attackName
      },
      questions: normalizedQs
    };
  });

  const totalQuestions = stages.reduce((sum, s) => sum + s.questions.length, 0);

  return {
    id: gymId,
    totalGyms: raw.totalGyms || TOTAL_GYMS,
    title: raw.title || '《勸學》（節錄）',
    author: raw.author || '荀子',
    source: raw.source || '《荀子·勸學》',
    element: elementType,
    badge: {
      id: badgeId,
      name: badgeName
    },
    spiritName: raw.spiritFamily?.name || '青藍靈',
    totalQuestions,
    stages,
    pokedex: raw.pokedex || {}
  };
}

// 依模式組裝本場對戰題目（快速精選戰自動排除獨立出現的「承上題」以免語境斷裂）
function buildBattleStages(mode) {
  return gymData.stages.map((st) => {
    let picked;
    if (mode === 'all') {
      picked = [...st.questions];
    } else {
      const standalone = st.questions.filter((q) => !q.question.startsWith('承上題'));
      const pool = standalone.length >= QUICK_MODE_PER_STAGE ? standalone : st.questions;
      picked = shuffleArray(pool).slice(0, Math.min(QUICK_MODE_PER_STAGE, pool.length));
    }
    return {
      ...st,
      questions: picked
    };
  });
}

// ==================== 本地存檔工具 ====================
function defaultProgress() {
  return {
    badges: [],
    bestAccuracy: null,
    unlockedDex: []
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      bestAccuracy: typeof parsed.bestAccuracy === 'number' ? parsed.bestAccuracy : null,
      unlockedDex: Array.isArray(parsed.unlockedDex) ? parsed.unlockedDex : []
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

// ==================== 畫面切換與頂部列 ====================
const SCREEN_LABELS = {
  home: '道館主頁',
  battle: '《勸學》道館對戰',
  capture: '收服文靈',
  pokedex: '文靈圖鑑',
  defeat: '挑戰結果'
};

function showScreen(name) {
  stopTypewriter();
  Object.entries(el.screens).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });
  el.topScreenLabel.textContent = SCREEN_LABELS[name] || '中文小精寶';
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

function syncModeButtons() {
  const isQuick = selectedMode === 'quick';
  el.modeQuick.classList.toggle('active', isQuick);
  el.modeQuick.setAttribute('aria-checked', String(isQuick));
  el.modeAll.classList.toggle('active', !isQuick);
  el.modeAll.setAttribute('aria-checked', String(!isQuick));
}

// ==================== 畫面 A：主頁渲染 ====================
function renderHome() {
  el.homePlayerSprite.innerHTML = getPlayerSprite();
  el.homeEnemySprite.innerHTML = getEnemySprite('stage1');
  el.homeBadgeIcon.innerHTML = getBadgeSprite();

  const hasQuanxueBadge = progress.badges.includes(gymData.badge.id);
  el.homeBadgeIcon.classList.toggle('locked', !hasQuanxueBadge);
  el.homeBadgeCount.textContent = `${progress.badges.length} / ${gymData.totalGyms}`;
  el.homeBestAccuracy.textContent =
    progress.bestAccuracy !== null ? `${progress.bestAccuracy}%` : '--%';

  if (el.homeBankInfo) {
    el.homeBankInfo.textContent = `MVP 篇章：《勸學》（${gymData.totalQuestions} 題完整題庫）`;
  }
  el.modeAll.textContent = `📚 全題庫特訓（${gymData.totalQuestions} 題・含補血）`;
  syncModeButtons();

  // 還原重置按鈕文字
  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';
}

// ==================== 畫面 B：回合制戰鬥 ====================
function startGymBattle() {
  audio.playClick();
  battle.mode = selectedMode;
  battle.potions = selectedMode === 'all' ? 3 : 0;
  battle.runStages = buildBattleStages(selectedMode);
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
  el.stageIndicator.textContent = `第 ${stage.stage}/${battle.runStages.length} 關`;

  el.enemySpriteBox.innerHTML = getEnemySprite(enemy.spriteId);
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

  // 全題庫特訓模式顯示「文言傷藥」補血按鈕
  const showHealBar = battle.mode === 'all';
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
  if (battle.mode !== 'all' || battle.potions <= 0) return;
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

// 打字機逐字顯示效果（點擊對話框即時顯示全文與高亮）
function startTypewriter(text) {
  stopTypewriter();
  typewriterFullText = text;
  el.dialogText.textContent = '';
  el.typewriterHint.textContent = '點擊對話框即時顯示全文';

  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx += 2;
    el.dialogText.textContent = typewriterFullText.slice(0, idx);
    if (idx >= typewriterFullText.length) {
      finishTypewriter();
    }
  }, 24);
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

    // 全題庫特訓模式：每連續答對 3 題自動回血 +25 HP
    let comboHealGained = 0;
    if (battle.mode === 'all' && battle.combo > 0 && battle.combo % 3 === 0) {
      comboHealGained = healPlayer(25);
    }

    if (comboHealGained > 0) {
      el.correctComboNote.textContent = `COMBO x${battle.combo}・💚回血 +${comboHealGained} HP!`;
    } else {
      el.correctComboNote.textContent = battle.combo >= 2 ? `COMBO x${battle.combo}!` : '命中弱點！';
    }
    el.correctExplanation.textContent = q.explanation;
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
      explanation: q.explanation
    });

    audio.playWrong();
    if (battle.playerHp > 0 && battle.playerHp <= 25) {
      audio.playLowHpAlert();
    }
    triggerTempClass(el.battleArena, 'anim-screen-shake', 420);
    updatePlayerStatusUI();

    // 強制彈出「文言解析卡」
    el.modalCounterText.textContent = `${stage.enemy.name}使出「${stage.enemy.attackName}」反擊！訓練家失去 25 HP。`;
    el.modalUserAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`
    );
    el.modalCorrectAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`
    );
    el.modalExplanationText.textContent = q.explanation;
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
    if (battle.mode === 'all' && battle.playerHp < battle.maxPlayerHp) {
      healPlayer(25);
    }
    loadStageEnemy();
    renderCurrentQuestion();
  } else {
    enterCaptureScreen();
  }
}

// ==================== 畫面 C：收服文靈與頒發徽章 ====================
function enterCaptureScreen() {
  audio.playStageClear();
  const accuracy = Math.round((battle.correctCount / battle.totalQuestions) * 100);
  if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
    progress.bestAccuracy = accuracy;
    saveProgress();
  }

  el.captureTitle.textContent = `擊敗館主荀子與「積土巨龍」！`;
  el.captureTargetSprite.innerHTML = getEnemySprite('stage3');
  el.captureTargetSprite.classList.remove('absorbed');
  el.captureBallWrap.innerHTML = getSpiritBallSprite();
  el.captureBallWrap.className = 'capture-ball-wrap hidden';
  el.captureStars.classList.add('hidden');
  el.captureMessage.textContent =
    '青藍靈已被削弱！點擊下方按鈕投擲「文靈球」收服它，並領取《勸學》徽章！';

  el.btnThrowBall.disabled = false;
  el.btnThrowBall.classList.remove('hidden');
  el.badgeAwardPanel.classList.add('hidden');

  el.awardBadgeSprite.innerHTML = getBadgeSprite();
  el.awardBadgeName.textContent = gymData.badge.name;
  el.awardAccuracySummary.textContent = `本次答對 ${battle.correctCount} / ${battle.totalQuestions} 題（答對率 ${accuracy}%）`;

  showScreen('capture');
}

function handleThrowSpiritBall() {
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
    el.captureMessage.textContent = `太好了！成功收服「${gymData.spiritName}」，並解鎖《勸學》文靈圖鑑！`;

    if (!progress.badges.includes(gymData.badge.id)) {
      progress.badges.push(gymData.badge.id);
    }
    if (!progress.unlockedDex.includes(gymData.id)) {
      progress.unlockedDex.push(gymData.id);
    }
    saveProgress();

    audio.playVictoryFanfare();
    el.badgeAwardPanel.classList.remove('hidden');
  }, 1700);
}

// ==================== 畫面 D：文靈圖鑑 ====================
function renderPokedex() {
  const unlocked = progress.unlockedDex.includes(gymData.id);

  el.pokedexStatusPill.textContent = unlocked ? '已收服' : '未收服';
  el.pokedexStatusPill.style.background = unlocked ? '#2e7d5b' : '#64748b';

  el.pokedexLocked.classList.toggle('hidden', unlocked);
  el.pokedexUnlocked.classList.toggle('hidden', !unlocked);

  if (!unlocked) {
    el.pokedexSilhouette.innerHTML = getEnemySprite('stage3');
    return;
  }

  el.dexSprite1.innerHTML = getEnemySprite('stage1');
  el.dexSprite2.innerHTML = getEnemySprite('stage2');
  el.dexSprite3.innerHTML = getEnemySprite('stage3');

  el.dexTitle.textContent = gymData.title;
  el.dexAuthor.textContent = gymData.author;
  el.dexSource.textContent = gymData.source;
  el.dexElement.textContent = gymData.element;

  const dex = gymData.pokedex;
  el.dexThesis.textContent = dex.coreThesis || dex.centralThesis || '';

  if (dex.structure) {
    el.dexStructureCard.classList.remove('hidden');
    el.dexStructure.textContent = dex.structure;
  } else {
    el.dexStructureCard.classList.add('hidden');
  }

  const techniques = dex.keyTechniques || dex.rhetoricAndArguments || [];
  el.dexRhetoricList.innerHTML = techniques
    .map((item) =>
      typeof item === 'string'
        ? `<li>${escapeHtml(item)}</li>`
        : `<li><strong>${escapeHtml(item.name)}：</strong>${escapeHtml(item.detail)}</li>`
    )
    .join('');

  const quotes = dex.keyQuotes || [];
  el.dexQuotesList.innerHTML = quotes
    .map((q) =>
      typeof q === 'string'
        ? `<li><span class="dex-quote-text">「${escapeHtml(q)}」</span></li>`
        : `<li><span class="dex-quote-text">「${escapeHtml(q.quote)}」</span><span class="dex-quote-note">${escapeHtml(q.note)}</span></li>`
    )
    .join('');
}

// ==================== 畫面 E：眼前一黑與錯題回顧 ====================
function enterDefeatScreen() {
  audio.playDefeat();

  if (battle.answeredCount > 0) {
    const accuracy = Math.round((battle.correctCount / battle.answeredCount) * 100);
    if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
      progress.bestAccuracy = accuracy;
      saveProgress();
    }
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

// ==================== 事件綁定與初始化 ====================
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

  el.modeQuick.addEventListener('click', () => {
    audio.playClick();
    selectedMode = 'quick';
    syncModeButtons();
  });

  el.modeAll.addEventListener('click', () => {
    audio.playClick();
    selectedMode = 'all';
    syncModeButtons();
  });

  el.btnEnterGym.addEventListener('click', startGymBattle);
  el.btnPokedexGoGym.addEventListener('click', startGymBattle);
  el.btnRetryGym.addEventListener('click', startGymBattle);

  el.btnOpenPokedex.addEventListener('click', () => {
    audio.playClick();
    showScreen('pokedex');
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
    saveProgress();
    renderHome();
  });

  el.dialogBox.addEventListener('click', () => {
    if (typewriterTimer) {
      finishTypewriter();
    }
  });

  el.optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      handleOptionSelect(idx);
    });
  });

  el.btnCorrectContinue.addEventListener('click', advanceBattle);

  el.btnModalContinue.addEventListener('click', () => {
    el.modalExplanation.classList.add('hidden');
    advanceBattle();
  });

  el.btnThrowBall.addEventListener('click', handleThrowSpiritBall);
  el.btnUsePotion.addEventListener('click', handleUsePotion);
}

async function init() {
  syncMuteButton();
  bindEvents();

  try {
    const res = await fetch('./data/quanxue.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    gymData = normalizeGymData(raw);
    renderHome();
  } catch (err) {
    console.error('載入題庫失敗：', err);
    el.screens.home.innerHTML = `
      <div class="pixel-box">
        <h2>題庫載入失敗</h2>
        <p>無法讀取 <code>data/quanxue.json</code>。請透過本地伺服器開啟本頁（例如 <code>python3 -m http.server</code>）。</p>
      </div>
    `;
  }
}

init();
