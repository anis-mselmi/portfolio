/**
 * Mechanical keyboard click, made with Web Audio (no audio file): a bright
 * snap from the switch, a mid "clack" from the keycap and a low thud as the
 * key bottoms out. Slight random variation keeps repeated presses natural.
 */

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    // Half a second of white noise, reused for every click
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

const vary = (x: number, amount = 0.12) => x * (1 + (Math.random() * 2 - 1) * amount);

/** A short burst of filtered noise with a fast decay. */
function burst(
  c: AudioContext,
  at: number,
  { freq, q, gain, decay }: { freq: number; q: number; gain: number; decay: number }
) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = vary(1, 0.2);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = vary(freq);
  filter.Q.value = q;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(vary(gain), at + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  src.connect(filter).connect(env).connect(c.destination);
  src.start(at, Math.random() * 0.4);
  src.stop(at + decay + 0.02);
}

/** Low body thud as the key hits the bottom of its travel. */
function thud(c: AudioContext, at: number, gain: number) {
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(vary(170), at);
  osc.frequency.exponentialRampToValueAtTime(70, at + 0.05);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
  osc.connect(env).connect(c.destination);
  osc.start(at);
  osc.stop(at + 0.08);
}

/** Key going down: snap, clack and thud. Call from a pointer or key event. */
export function keyDown() {
  const c = audio();
  void c.resume();
  const t = c.currentTime + 0.005;
  burst(c, t, { freq: 3800, q: 1.4, gain: 0.5, decay: 0.018 });
  burst(c, t + 0.004, { freq: 1300, q: 2.2, gain: 0.45, decay: 0.045 });
  thud(c, t + 0.006, 0.35);
}

/** Key coming back up: a lighter tick. */
export function keyUp() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  burst(ctx, t, { freq: 2600, q: 1.8, gain: 0.18, decay: 0.022 });
}

/** Spread onto any pressable element to give it the keyboard click. */
export const clickSound = {
  onPointerDown: keyDown,
  onPointerUp: keyUp,
};
