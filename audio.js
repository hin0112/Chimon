// audio.js — Web Audio API 8-bit 復古掌機音效合成器

const MUTE_STORAGE_KEY = 'chinesemon_muted_v1';

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = this._loadMuteState();
  }

  _loadMuteState() {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // ignore storage errors
    }
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  _ensureContext() {
    if (this.muted) return null;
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
    osc.stop(now + duration + 0.01);
  }

  // 按鈕點擊聲
  playClick() {
    this._playTone({ freq: 780, endFreq: 980, duration: 0.045, type: 'square', volume: 0.055 });
  }

  // 出招攻擊聲（答對）
  playAttack() {
    this._playTone({ freq: 523.25, duration: 0.06, type: 'square', volume: 0.075, delay: 0 });
    this._playTone({ freq: 659.25, duration: 0.06, type: 'square', volume: 0.075, delay: 0.055 });
    this._playTone({ freq: 1046.5, endFreq: 880, duration: 0.14, type: 'square', volume: 0.08, delay: 0.11 });
  }

  // 敵方受擊聲
  playHit() {
    this._playTone({ freq: 240, endFreq: 90, duration: 0.12, type: 'sawtooth', volume: 0.08, delay: 0.14 });
  }

  // 答錯震動聲
  playWrong() {
    this._playTone({ freq: 220, endFreq: 165, duration: 0.12, type: 'sawtooth', volume: 0.09, delay: 0 });
    this._playTone({ freq: 155, endFreq: 95, duration: 0.2, type: 'square', volume: 0.09, delay: 0.11 });
  }

  // 低血量警報聲（HP <= 25）
  playLowHpAlert() {
    this._playTone({ freq: 880, duration: 0.08, type: 'square', volume: 0.06, delay: 0.28 });
    this._playTone({ freq: 660, duration: 0.08, type: 'square', volume: 0.06, delay: 0.4 });
  }

  // 敵人進化／過關提示音
  playStageClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.09, type: 'square', volume: 0.065, delay: idx * 0.075 });
    });
  }

  // 補血回復音效（經典寶可夢中心風格上行琶音）
  playHeal() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.085, type: 'triangle', volume: 0.095, delay: idx * 0.06 });
    });
  }

  // 屬性相剋 1.5x 額外爆擊音效
  playSuperEffective() {
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, duration: 0.08, type: 'square', volume: 0.085, delay: 0.08 + idx * 0.055 });
    });
  }

  // 文靈進化閃爍音效（1.2 秒上行交替音）
  playEvolve() {
    const seq = [392, 493.88, 440, 587.33, 523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, idx) => {
      this._playTone({ freq: f, duration: 0.1, type: 'square', volume: 0.065, delay: idx * 0.12 });
    });
  }

  // 投擲文靈球搖晃聲
  playBallShake(delay = 0) {
    this._playTone({ freq: 340, endFreq: 460, duration: 0.09, type: 'triangle', volume: 0.09, delay });
    this._playTone({ freq: 420, endFreq: 310, duration: 0.08, type: 'triangle', volume: 0.07, delay: delay + 0.1 });
  }

  // 收服成功 8-bit 勝利配樂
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

  // 眼前一黑敗北音效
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
