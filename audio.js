// كل الأصوات متولدة بالكود (من غير ملفات صوت)
const Sound = {
  ctx: null, master: null, timer: null, step: 0,
  settings: { sfx: true, music: true, volume: 60 },

  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.master.gain.value = this.settings.volume / 100;
  },

  tone(freq, dur, type = 'square', vol = 0.15, endFreq = freq, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  },

  play(name) {
    if (!this.settings.sfx) return;
    if (name === 'coin') { this.tone(988, 0.08); this.tone(1319, 0.16, 'square', 0.12, 1319, 0.07); }
    if (name === 'move') this.tone(300, 0.09, 'triangle', 0.2, 600);
    if (name === 'click') this.tone(600, 0.06, 'sine', 0.2);
    if (name === 'crash') { this.tone(220, 0.6, 'sawtooth', 0.35, 30); this.tone(90, 0.5, 'square', 0.3, 25); }
  },

  startMusic() {
    this.stopMusic();
    if (!this.settings.music || !this.ctx) return;
    const notes = [262, 330, 392, 523, 392, 330, 294, 370, 440, 587, 440, 370];
    this.timer = setInterval(() => {
      this.tone(notes[this.step % notes.length], 0.15, 'triangle', 0.09);
      if (this.step % 4 === 0) this.tone(notes[this.step % notes.length] / 4, 0.3, 'sine', 0.25);
      this.step++;
    }, 170);
  },

  stopMusic() { clearInterval(this.timer); },
};
