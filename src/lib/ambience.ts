/**
 * An original, generated underwater-style ambient loop (no audio file):
 * slow detuned pad chords, a soft bass, sparse pentatonic bell notes through
 * an echo and a long reverb, and the odd bubble. Everything is scheduled a
 * little ahead of time on the Web Audio clock so it never stutters.
 */

type Chord = { bass: number; pad: number[] };

// Am9 → Fmaj9 → Cmaj7 → G6, one chord per bar
const CHORDS: Chord[] = [
  { bass: 45, pad: [57, 60, 64, 67, 71] },
  { bass: 41, pad: [53, 57, 60, 64, 67] },
  { bass: 48, pad: [55, 59, 60, 64] },
  { bass: 43, pad: [55, 59, 62, 64] },
];
// A minor pentatonic: fits every chord above
const MELODY = [69, 72, 74, 76, 79, 81, 84];

const BAR_S = 4.8;
const STEP_S = BAR_S / 8;
const LOOKAHEAD_S = 0.6;
const VOLUME = 0.5;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function makeReverb(ctx: AudioContext, seconds = 3.2): ConvolverNode {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const node = ctx.createConvolver();
  node.buffer = buffer;
  return node;
}

export class Ambience {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private dry!: BiquadFilterNode;
  private fx!: GainNode;
  private timer: number | null = null;
  private nextBar = 0;
  private nextStep = 0;
  private nextBubble = 0;
  private bar = 0;
  private lastNote = 3;

  private setup(): AudioContext {
    const ctx = new AudioContext();
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // Muffled, "under water" tone for everything
    this.dry = ctx.createBiquadFilter();
    this.dry.type = 'lowpass';
    this.dry.frequency.value = 1900;
    this.dry.Q.value = 0.4;
    this.dry.connect(this.master);

    // Effects send: echo with a darkening feedback loop, then a long reverb
    this.fx = ctx.createGain();
    const delay = ctx.createDelay(2);
    delay.delayTime.value = STEP_S * 1.5;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.42;
    const darken = ctx.createBiquadFilter();
    darken.type = 'lowpass';
    darken.frequency.value = 2200;
    this.fx.connect(delay);
    delay.connect(darken);
    darken.connect(feedback);
    feedback.connect(delay);

    const reverb = makeReverb(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.fx.connect(reverb);
    darken.connect(reverb);
    reverb.connect(wet);
    wet.connect(this.dry);
    return ctx;
  }

  private voice(
    freq: number,
    at: number,
    { type = 'sine', gain, attack, hold, release, detune = 0, send = 0 }: {
      type?: OscillatorType;
      gain: number;
      attack: number;
      hold: number;
      release: number;
      detune?: number;
      send?: number;
    }
  ) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(gain, at + attack);
    env.gain.setValueAtTime(gain, at + attack + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release);
    osc.connect(env);
    env.connect(this.dry);
    if (send) {
      const s = ctx.createGain();
      s.gain.value = send;
      env.connect(s);
      s.connect(this.fx);
    }
    osc.start(at);
    osc.stop(at + attack + hold + release + 0.05);
  }

  private playBar(at: number) {
    const chord = CHORDS[this.bar % CHORDS.length];
    this.bar += 1;
    for (const note of chord.pad) {
      for (const detune of [-7, 7]) {
        this.voice(hz(note), at, {
          type: 'triangle',
          gain: 0.028,
          attack: 1.6,
          hold: BAR_S - 1.6,
          release: 2.4,
          detune,
          send: 0.5,
        });
      }
    }
    this.voice(hz(chord.bass - 12), at, { gain: 0.16, attack: 0.6, hold: BAR_S - 1.2, release: 1.4 });
  }

  private playStep(at: number) {
    if (Math.random() > 0.42) return;
    // Mostly small steps, the way a hummed tune moves
    const move = Math.round((Math.random() - 0.5) * 4);
    this.lastNote = Math.max(0, Math.min(MELODY.length - 1, this.lastNote + move));
    this.voice(hz(MELODY[this.lastNote]), at, {
      gain: 0.07,
      attack: 0.01,
      hold: 0.05,
      release: 1.6,
      send: 0.9,
    });
  }

  private playBubble(at: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const from = 300 + Math.random() * 300;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(from * 3.2, at + 0.09);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(0.035, at + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
    osc.connect(env);
    env.connect(this.dry);
    osc.start(at);
    osc.stop(at + 0.15);
  }

  private schedule = () => {
    const ctx = this.ctx!;
    const until = ctx.currentTime + LOOKAHEAD_S;
    while (this.nextBar < until) {
      this.playBar(this.nextBar);
      this.nextBar += BAR_S;
    }
    while (this.nextStep < until) {
      this.playStep(this.nextStep);
      this.nextStep += STEP_S;
    }
    while (this.nextBubble < until) {
      this.playBubble(this.nextBubble);
      // Bubbles now and then, sometimes in a quick pair
      this.nextBubble += Math.random() < 0.3 ? 0.14 : 1.5 + Math.random() * 3.5;
    }
  };

  /** Must be called from a click or key press (browser autoplay rules). */
  async start() {
    if (!this.ctx) this.ctx = this.setup();
    const ctx = this.ctx;
    await ctx.resume();
    const now = ctx.currentTime;
    this.nextBar = this.nextStep = now + 0.1;
    this.nextBubble = now + 1.2;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(VOLUME, now + 2);
    this.schedule();
    if (this.timer === null) this.timer = window.setInterval(this.schedule, 150);
  }

  stop() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 1);
    // Let the fade finish, then stop the clock so nothing runs in the background.
    window.setTimeout(() => {
      if (this.timer === null) void ctx.suspend();
    }, 1200);
  }
}
