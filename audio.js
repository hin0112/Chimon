// audio.js — Web Audio API 8-bit 復古掌機音效＋初代 Game Boy 風格三聲道背景音樂引擎

const MUTE_STORAGE_KEY = 'chinesemon_muted_v1';
const BGM_STORAGE_KEY = 'chinesemon_bgm_enabled_v1';

// 音高對照表（Hz）
const N = {
  _: 0,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51
};

// 四首原創初代 Game Boy (DMG-01) 風格 8-bit 背景音樂（每步為半拍 1/8 音符）
const BGM_TRACKS = {
  // 1. 大地圖出發曲（明快冒險風，G 大調 132 BPM）
  overworld: {
    bpm: 132,
    lead: [
      'G4', 'B4', 'D5', 'G5', 'Fs5', 'E5', 'D5', '_',
      'E5', 'D5', 'C5', 'B4', 'A4', '_', 'D5', '_',
      'G4', 'B4', 'D5', 'G5', 'A5', 'G5', 'Fs5', 'E5',
      'D5', 'B4', 'A4', 'Fs4', 'G4', '_', '_', '_',
      'C5', 'E5', 'G5', 'E5', 'D5', 'B4', 'G4', '_',
      'A4', 'C5', 'E5', 'C5', 'D5', '_', 'Fs5', '_',
      'G5', 'Fs5', 'E5', 'D5', 'C5', 'B4', 'A4', 'G4',
      'A4', 'B4', 'C5', 'D5', 'G4', '_', '_', '_'
    ],
    harmony: [
      'B3', '_', 'G4', '_', 'D4', '_', 'B4', '_',
      'C4', '_', 'G4', '_', 'D4', '_', 'Fs4', '_',
      'B3', '_', 'G4', '_', 'C4', '_', 'E4', '_',
      'D4', '_', 'C4', '_', 'B3', '_', 'D4', '_',
      'E4', '_', 'C5', '_', 'D4', '_', 'B4', '_',
      'C4', '_', 'A4', '_', 'D4', '_', 'A4', '_',
      'B4', '_', 'G4', '_', 'E4', '_', 'C4', '_',
      'D4', '_', 'Fs4', '_', 'B3', '_', 'D4', '_'
    ],
    bass: [
      'G3', '_', 'D3', '_', 'G3', '_', 'D3', '_',
      'C3', '_', 'G3', '_', 'D3', '_', 'A3', '_',
      'G3', '_', 'D3', '_', 'C3', '_', 'G3', '_',
      'D3', '_', 'D3', '_', 'G3', 'D3', 'G3', '_',
      'C3', '_', 'G3', '_', 'G3', '_', 'D3', '_',
      'A3', '_', 'E3', '_', 'D3', '_', 'A3', '_',
      'G3', '_', 'D3', '_', 'C3', '_', 'A3', '_',
      'D3', '_', 'D3', '_', 'G3', '_', 'D3', '_'
    ]
  },

  // 2. 一般道館對戰曲（熱血疾走小調，D 小調 162 BPM）
  battle: {
    bpm: 162,
    lead: [
      'D5', 'A4', 'D5', 'F5', 'E5', 'D5', 'C5', 'A4',
      'Bb4', 'A4', 'G4', 'A4', 'Bb4', 'C5', 'D5', '_',
      'F5', 'E5', 'D5', 'C5', 'D5', 'F5', 'A5', '_',
      'G5', 'F5', 'E5', 'D5', 'Cs5', '_', 'A4', '_',
      'D5', 'F5', 'A5', 'F5', 'G5', 'E5', 'C5', 'E5',
      'F5', 'D5', 'Bb4', 'D5', 'E5', 'Cs5', 'A4', '_',
      'Bb4', 'D5', 'F5', 'G5', 'A5', 'G5', 'F5', 'E5',
      'D5', 'Cs5', 'D5', 'E5', 'D5', '_', '_', '_'
    ],
    harmony: [
      'F4', '_', 'A4', '_', 'G4', '_', 'E4', '_',
      'D4', '_', 'G4', '_', 'F4', '_', 'A4', '_',
      'A4', '_', 'F4', '_', 'A4', '_', 'D5', '_',
      'Bb4', '_', 'G4', '_', 'E4', '_', 'Cs4', '_',
      'A4', '_', 'D5', '_', 'E4', '_', 'G4', '_',
      'D4', '_', 'F4', '_', 'Cs4', '_', 'E4', '_',
      'G4', '_', 'Bb4', '_', 'A4', '_', 'G4', '_',
      'F4', '_', 'E4', '_', 'F4', '_', 'A4', '_'
    ],
    bass: [
      'D3', 'D3', 'A3', 'D3', 'C3', 'C3', 'G3', 'C3',
      'Bb3', 'Bb3', 'F3', 'Bb3', 'A3', 'A3', 'E3', 'A3',
      'D3', 'D3', 'A3', 'D3', 'F3', 'F3', 'C3', 'F3',
      'G3', 'G3', 'D3', 'G3', 'A3', 'A3', 'E3', 'A3',
      'D3', 'A3', 'D3', 'A3', 'C3', 'G3', 'C3', 'G3',
      'Bb3', 'F3', 'Bb3', 'F3', 'A3', 'E3', 'A3', 'E3',
      'G3', 'D3', 'G3', 'Bb3', 'A3', 'E3', 'A3', 'G3',
      'F3', 'E3', 'D3', 'A3', 'D3', 'D3', 'A3', '_'
    ]
  },

  // 3. 館主 BOSS / 隱藏冠軍終極戰曲（史詩高張力，E 小調 174 BPM）
  boss: {
    bpm: 174,
    lead: [
      'E5', 'E5', 'G5', 'Fs5', 'E5', 'B4', 'E5', 'G5',
      'A5', 'G5', 'Fs5', 'E5', 'Ds5' in N ? 'Ds5' : 'Eb5', 'B4', 'Fs5', '_',
      'E5', 'G5', 'B5', 'A5', 'G5', 'Fs5', 'E5', 'D5',
      'C5', 'E5', 'G5', 'Fs5', 'E5', 'Eb5', 'B4', '_',
      'B5', 'A5', 'G5', 'Fs5', 'G5', 'B5', 'E5', 'G5',
      'A5', 'G5', 'Fs5', 'E5', 'Fs5', 'A5', 'Eb5', 'Fs5',
      'G5', 'Fs5', 'E5', 'D5', 'C5', 'B4', 'A4', 'B4',
      'E5', 'Fs5', 'G5', 'A5', 'B5', '_', 'E5', '_'
    ],
    harmony: [
      'G4', 'B4', 'E5', 'B4', 'G4', 'B4', 'E5', 'B4',
      'A4', 'C5', 'E5', 'C5', 'Fs4', 'B4', 'Eb5', 'B4',
      'G4', 'B4', 'E5', 'B4', 'G4', 'B4', 'D5', 'B4',
      'E4', 'G4', 'C5', 'G4', 'Fs4', 'B4', 'Eb5', 'B4',
      'G4', 'B4', 'E5', 'B4', 'G4', 'B4', 'E5', 'B4',
      'Fs4', 'A4', 'D5', 'A4', 'Fs4', 'B4', 'Eb5', 'B4',
      'E4', 'G4', 'B4', 'G4', 'C4', 'E4', 'A4', 'E4',
      'G4', 'B4', 'E5', 'Fs5', 'G5', '_', 'B4', '_'
    ],
    bass: [
      'E3', 'E3', 'B3', 'E3', 'E3', 'E3', 'B3', 'E3',
      'C3', 'C3', 'G3', 'C3', 'B3', 'B3', 'Fs3', 'B3',
      'E3', 'E3', 'B3', 'E3', 'D3', 'D3', 'A3', 'D3',
      'C3', 'C3', 'G3', 'C3', 'B3', 'B3', 'Fs3', 'B3',
      'E3', 'B3', 'E3', 'B3', 'E3', 'B3', 'E3', 'B3',
      'D3', 'A3', 'D3', 'A3', 'B3', 'Fs3', 'B3', 'Fs3',
      'C3', 'G3', 'C3', 'G3', 'A3', 'E3', 'A3', 'B3',
      'E3', 'Fs3', 'G3', 'A3', 'B3', 'B3', 'E3', '_'
    ]
  },

  // 4. 收服／勝利凱旋曲（C 大調 144 BPM）
  victory: {
    bpm: 144,
    lead: [
      'C5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', '_',
      'A5', 'G5', 'F5', 'E5', 'D5', '_', 'G5', '_',
      'E5', 'G5', 'C6', 'B5', 'A5', 'G5', 'F5', 'E5',
      'D5', 'E5', 'F5', 'G5', 'C5', '_', '_', '_'
    ],
    harmony: [
      'E4', '_', 'C5', '_', 'G4', '_', 'E5', '_',
      'F4', '_', 'C5', '_', 'G4', '_', 'B4', '_',
      'G4', '_', 'E5', '_', 'F4', '_', 'C5', '_',
      'G4', '_', 'B4', '_', 'E4', '_', 'G4', '_'
    ],
    bass: [
      'C3', '_', 'G3', '_', 'C3', '_', 'G3', '_',
      'F3', '_', 'C3', '_', 'G3', '_', 'D3', '_',
      'C3', '_', 'G3', '_', 'F3', '_', 'A3', '_',
      'G3', '_', 'G3', '_', 'C3', 'G3', 'C3', '_'
    ]
  }
};

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = this._loadBool(MUTE_STORAGE_KEY, false);
    this.bgmEnabled = this._loadBool(BGM_STORAGE_KEY, true);
    this.currentTrack = 'overworld';
    this.bgmStep = 0;
    this.bgmTimer = null;
    this.unlocked = false;

    this._bindAutoUnlock();
  }

  _loadBool(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      if (val === null) return fallback;
      return val === 'true';
    } catch {
      return fallback;
    }
  }

  _saveBool(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch {
      // ignore storage errors
    }
  }

  _bindAutoUnlock() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      this._ensureContext(true);
      if (this.bgmEnabled && !this.muted) {
        this._startBgmLoop();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    // 分頁切到背景時暫停 BGM，回來時續播
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this._stopBgmLoop();
      } else if (this.unlocked && this.bgmEnabled && !this.muted) {
        this._startBgmLoop();
      }
    });
  }

  isMuted() {
    return this.muted;
  }

  isBgmEnabled() {
    return this.bgmEnabled;
  }

  toggleMute() {
    this.muted = !this.muted;
    this._saveBool(MUTE_STORAGE_KEY, this.muted);
    if (this.muted) {
      this._stopBgmLoop();
    } else {
      this.unlocked = true;
      this.playClick();
      if (this.bgmEnabled) {
        this._startBgmLoop();
      }
    }
    return this.muted;
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    this._saveBool(BGM_STORAGE_KEY, this.bgmEnabled);
    if (this.bgmEnabled && !this.muted) {
      this.unlocked = true;
      this.playClick();
      this._startBgmLoop();
    } else {
      this._stopBgmLoop();
    }
    return this.bgmEnabled;
  }

  // 依遊戲場景自動切換初代 Game Boy 風格背景音樂
  setBgmTrack(trackName) {
    if (!BGM_TRACKS[trackName]) return;
    if (this.currentTrack === trackName && this.bgmTimer) return;
    this.currentTrack = trackName;
    this.bgmStep = 0;
    if (this.unlocked && this.bgmEnabled && !this.muted && !document.hidden) {
      this._startBgmLoop();
    }
  }

  _stopBgmLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _startBgmLoop() {
    this._stopBgmLoop();
    if (this.muted || !this.bgmEnabled) return;
    const track = BGM_TRACKS[this.currentTrack] || BGM_TRACKS.overworld;
    const stepMs = Math.round((60 / track.bpm / 2) * 1000); // 1/8 音符步長

    const tick = () => {
      if (this.muted || !this.bgmEnabled || document.hidden) return;
      const ctx = this._ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const len = track.lead.length;
      const idx = this.bgmStep % len;
      const dur = (stepMs / 1000) * 0.88;

      const leadFreq = N[track.lead[idx]] || 0;
      const harmFreq = N[track.harmony[idx]] || 0;
      const bassFreq = N[track.bass[idx]] || 0;

      // 聲道 1：主旋律（清亮方波）
      if (leadFreq > 0) {
        this._playTone({ freq: leadFreq, duration: dur, type: 'square', volume: 0.026 });
      }
      // 聲道 2：和聲琶音（輕柔方波）
      if (harmFreq > 0) {
        this._playTone({ freq: harmFreq, duration: dur * 0.72, type: 'square', volume: 0.013 });
      }
      // 聲道 3：低音貝斯（彈性三角波）
      if (bassFreq > 0) {
        this._playTone({ freq: bassFreq, duration: dur * 0.9, type: 'triangle', volume: 0.042 });
      }

      this.bgmStep = (this.bgmStep + 1) % len;
    };

    tick();
    this.bgmTimer = setInterval(tick, stepMs);
  }

  _ensureContext(forceCreate = false) {
    if (this.muted && !forceCreate) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone({
    freq = 440,
    endFreq = null,
    duration = 0.08,
    type = 'square',
    volume = 0.08,
    delay = 0
  }) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.012);
  }

  // ==================== 8-bit 互動音效 ====================
  playClick() {
    this._playTone({ freq: 780, endFreq: 980, duration: 0.045, type: 'square', volume: 0.055 });
  }

  playAttack() {
    this._playTone({ freq: 523.25, duration: 0.06, type: 'square', volume: 0.075, delay: 0 });
    this._playTone({ freq: 659.25, duration: 0.06, type: 'square', volume: 0.075, delay: 0.055 });
    this._playTone({ freq: 1046.5, endFreq: 880, duration: 0.14, type: 'square', volume: 0.08, delay: 0.11 });
  }

  playHit() {
    this._playTone({ freq: 240, endFreq: 90, duration: 0.12, type: 'sawtooth', volume: 0.08, delay: 0.14 });
  }

  playWrong() {
    this._playTone({ freq: 220, endFreq: 165, duration: 0.12, type: 'sawtooth', volume: 0.09, delay: 0 });
    this._playTone({ freq: 155, endFreq: 95, duration: 0.2, type: 'square', volume: 0.09, delay: 0.11 });
  }

  playLowHpAlert() {
    this._playTone({ freq: 880, duration: 0.08, type: 'square', volume: 0.06, delay: 0.28 });
    this._playTone({ freq: 660, duration: 0.08, type: 'square', volume: 0.06, delay: 0.4 });
  }

  playStageClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.09, type: 'square', volume: 0.065, delay: idx * 0.075 });
    });
  }

  playHeal() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.085, type: 'triangle', volume: 0.095, delay: idx * 0.06 });
    });
  }

  playSuperEffective() {
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.08, type: 'square', volume: 0.085, delay: 0.08 + idx * 0.055 });
    });
  }

  playEvolve() {
    const seq = [392, 493.88, 440, 587.33, 523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, idx) => {
      this._playTone({ freq: f, duration: 0.1, type: 'square', volume: 0.065, delay: idx * 0.12 });
    });
  }

  playBallShake(delay = 0) {
    this._playTone({ freq: 340, endFreq: 460, duration: 0.09, type: 'triangle', volume: 0.09, delay });
    this._playTone({ freq: 420, endFreq: 310, duration: 0.08, type: 'triangle', volume: 0.07, delay: delay + 0.1 });
  }

  playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.11, t: 0.0 },
      { f: 523.25, d: 0.11, t: 0.12 },
      { f: 523.25, d: 0.11, t: 0.24 },
      { f: 523.25, d: 0.26, t: 0.36 },
      { f: 415.3, d: 0.24, t: 0.64 },
      { f: 466.16, d: 0.24, t: 0.9 },
      { f: 523.25, d: 0.16, t: 1.16 },
      { f: 466.16, d: 0.12, t: 1.34 },
      { f: 523.25, d: 0.45, t: 1.48 }
    ];
    melody.forEach((m) => {
      this._playTone({ freq: m.f, duration: m.d, type: 'square', volume: 0.075, delay: m.t });
      this._playTone({ freq: m.f / 2, duration: m.d, type: 'triangle', volume: 0.05, delay: m.t });
    });
  }

  playDefeat() {
    const notes = [
      { f: 392.0, d: 0.16, t: 0 },
      { f: 349.23, d: 0.16, t: 0.18 },
      { f: 311.13, d: 0.18, t: 0.36 },
      { f: 261.63, d: 0.4, t: 0.56 }
    ];
    notes.forEach((n) => {
      this._playTone({ freq: n.f, duration: n.d, type: 'sawtooth', volume: 0.07, delay: n.t });
    });
  }
}

export const audio = new RetroAudioEngine();
