/** Game sounds, made with Web Audio so there are no files to load. */
export class Sfx {
  muted = false;
  private ctx?: AudioContext;
  private out?: GainNode;
  private noise?: AudioBuffer;

  /** Browsers only allow sound after a click, so this runs when the game starts. */
  unlock() {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.35;
      this.out.connect(this.ctx.destination);
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    void this.ctx.resume();
  }

  toggle() {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  private burst(vol: number, length: number, from: number, to: number, delay = 0) {
    if (!this.ctx || !this.out || !this.noise || vol <= 0) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    src.connect(filter).connect(gain).connect(this.out);
    src.start(t, Math.random() * 0.4, length);
  }

  private tone(vol: number, length: number, from: number, to: number, delay = 0, type: OscillatorType = "sine") {
    if (!this.ctx || !this.out) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(this.out);
    osc.start(t);
    osc.stop(t + length);
  }

  shot(vol: number) {
    if (vol <= 0) return;
    this.burst(0.8 * vol, 0.16, 6500, 400);
    this.tone(0.6 * vol, 0.09, 170, 45);
  }
  hit(kill: boolean) {
    this.tone(0.35, 0.04, 2100, 1500, 0, "square");
    if (kill) this.tone(0.35, 0.08, 1300, 700, 0.06, "square");
  }
  reload() {
    [0.15, 0.8, 1.35].forEach((d, i) => this.burst(0.5, 0.05, 3500 + i * 800, 900, d));
  }
  empty() {
    this.burst(0.4, 0.03, 4000, 1500);
  }
  pin() {
    this.tone(0.2, 0.05, 2600, 1800, 0, "triangle");
  }
  boom() {
    this.burst(1.6, 1.1, 2600, 60);
    this.tone(1.2, 0.6, 95, 25);
  }
  hurt() {
    this.burst(0.6, 0.1, 900, 200);
  }
  uav() {
    [520, 660, 880].forEach((f, i) => this.tone(0.25, 0.14, f, f, i * 0.12, "triangle"));
  }
  wave() {
    [196, 233, 294].forEach((f, i) => this.tone(0.3, 0.6, f, f, i * 0.16, "sawtooth"));
  }
  over() {
    [294, 233, 147].forEach((f, i) => this.tone(0.3, 0.8, f, f * 0.95, i * 0.28, "sawtooth"));
  }

  close() {
    void this.ctx?.close();
  }
}
