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

// 全域狀態
let gymData = null;
let progress = loadProgress();
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  stageIndex: 0,
  questionIndexInStage: 0,
  globalQuestionIndex: 0,
  totalQuestions: 0,
  playerHp: 100,
  maxPlayerHp: 100,
  enemyHp: 100,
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

  // 還原重置按鈕文字
  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';
}

// ==================== 畫面 B：回合制戰鬥 ====================
function startGymBattle() {
  audio.playClick();
  battle.stageIndex = 0;
  battle.questionIndexInStage = 0;
  battle.globalQuestionIndex = 0;
  battle.totalQuestions = gymData.stages.reduce((sum, s) => sum + s.questions.length, 0);
  battle.playerHp = 100;
  battle.maxPlayerHp = 100;
  battle.enemyHp = 100;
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
  return gymData.stages[battle.stageIndex];
}

function getCurrentQuestion() {
  const stage = getCurrentStage();
  return stage.questions[battle.questionIndexInStage];
}

function loadStageEnemy() {
  const stage = getCurrentStage();
  const enemy = stage.enemy;
  battle.enemyHp = 100;

  el.enemyName.textContent = enemy.name;
  el.enemyLevel.textContent = `LV.${enemy.level}`;
  el.enemyElement.textContent = enemy.element;
  el.stageIndicator.textContent = `第 ${stage.stage}/${gymData.stages.length} 關`;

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
    btn.querySelector('.move-text').textContent = optText;
  });

  updatePlayerStatusUI();
  startTypewriter(q.question);
}

// 打字機逐字顯示效果（點擊對話框即時顯示全文）
function startTypewriter(text) {
  stopTypewriter();
  typewriterFullText = text;
  el.dialogText.textContent = '';
  el.typewriterHint.textContent = '點擊對話框即時顯示全文';

  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx++;
    el.dialogText.textContent = typewriterFullText.slice(0, idx);
    if (idx >= typewriterFullText.length) {
      finishTypewriter();
    }
  }, 22);
}

function finishTypewriter() {
  stopTypewriter();
  if (typewriterFullText) {
    el.dialogText.textContent = typewriterFullText;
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
  // 強制重排以重播動畫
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

  // 鎖定所有招式按鈕
  el.optionBtns.forEach((btn) => {
    btn.disabled = true;
  });

  if (isCorrect) {
    battle.correctCount++;
    battle.combo++;
    el.optionBtns[selectedIndex].classList.add('is-correct');

    // 計算本關每題傷害（每關 2 題各扣 50%）
    const damage = Math.ceil(100 / stage.questions.length);
    battle.enemyHp = Math.max(0, battle.enemyHp - damage);

    audio.playAttack();
    audio.playHit();
    triggerTempClass(el.playerSpriteBox, 'anim-player-attack', 340);
    triggerTempClass(el.attackFlash, 'active', 380);
    triggerTempClass(el.enemySpriteBox, 'anim-enemy-hit', 460);

    updateHpBar(el.enemyHpBar, battle.enemyHp);
    updatePlayerStatusUI();

    el.correctComboNote.textContent = battle.combo >= 2 ? `COMBO x${battle.combo}!` : '命中弱點！';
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
    el.modalUserAnswer.textContent = `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`;
    el.modalCorrectAnswer.textContent = `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`;
    el.modalExplanationText.textContent = q.explanation;
    el.modalExplanation.classList.remove('hidden');
  }
}

function advanceBattle() {
  audio.playClick();

  // 若玩家 HP 歸零，進入「眼前一黑」錯題回顧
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

  // 進入下一關敵人，或通關進入收服畫面
  battle.stageIndex++;
  battle.questionIndexInStage = 0;

  if (battle.stageIndex < gymData.stages.length) {
    audio.playStageClear();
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

  // 吸收動畫 + 文靈球搖晃三次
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
    el.captureMessage.textContent = `太好了！成功收服「${gymData.spiritFamily.name}」，並解鎖《勸學》文靈圖鑑！`;

    // 寫入徽章與圖鑑解鎖進度至 localStorage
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
  el.dexAuthor.textContent = `${gymData.author}（${gymData.dynasty}）`;
  el.dexSource.textContent = gymData.source;
  el.dexElement.textContent = gymData.element;
  el.dexThesis.textContent = gymData.pokedex.centralThesis;

  el.dexRhetoricList.innerHTML = gymData.pokedex.rhetoricAndArguments
    .map((item) => `<li><strong>${item.name}：</strong>${item.detail}</li>`)
    .join('');

  el.dexQuotesList.innerHTML = gymData.pokedex.keyQuotes
    .map(
      (q) =>
        `<li><span class="dex-quote-text">「${q.quote}」</span><span class="dex-quote-note">${q.note}</span></li>`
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
        <div class="mistake-q">${idx + 1}. [${m.tag}] ${m.question}</div>
        <div class="mistake-ans">正確答案：${m.correctAnswer}</div>
        <div class="mistake-exp">解析：${m.explanation}</div>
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

  // 兩段式安全重置進度（避免瀏覽器原生 confirm 彈窗打斷操作）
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

  // 點擊對話框即時顯示全文
  el.dialogBox.addEventListener('click', () => {
    if (typewriterTimer) {
      finishTypewriter();
    }
  });

  // 選項按鈕點擊
  el.optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      handleOptionSelect(idx);
    });
  });

  // 答對後繼續
  el.btnCorrectContinue.addEventListener('click', advanceBattle);

  // 答錯解析卡點擊繼續
  el.btnModalContinue.addEventListener('click', () => {
    el.modalExplanation.classList.add('hidden');
    advanceBattle();
  });

  // 投擲文靈球
  el.btnThrowBall.addEventListener('click', handleThrowSpiritBall);
}

async function init() {
  syncMuteButton();
  bindEvents();

  try {
    const res = await fetch('./data/quanxue.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    gymData = await res.json();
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
