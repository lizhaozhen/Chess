// Small building blocks for making sounds with the Web Audio API. No audio files needed.

let context: AudioContext | null = null;

export function audio() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

// A fading note. Give `slideTo` to glide the pitch, like "boing" or "wheee".
export function tone(at: number, frequency: number, duration: number, volume: number, type: OscillatorType = 'sine', slideTo?: number) {
  const ctx = audio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}

// A rush of noise through a filter: clicks, whooshes and splashes.
export function noise(at: number, duration: number, volume: number, filter: BiquadFilterType, from: number, to = from) {
  const ctx = audio();
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
  const source = ctx.createBufferSource();
  const shape = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  shape.type = filter;
  shape.frequency.setValueAtTime(from, at);
  shape.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.value = volume;
  source.connect(shape).connect(gain).connect(ctx.destination);
  source.start(at);
}

// A rough, muffled buzz: good for grunts and honks.
export function buzz(at: number, frequency: number, slideTo: number, duration: number, volume: number, cutoff: number) {
  const ctx = audio();
  const osc = ctx.createOscillator();
  const shape = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(frequency, at);
  osc.frequency.exponentialRampToValueAtTime(slideTo, at + duration);
  shape.type = 'lowpass';
  shape.frequency.value = cutoff;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(shape).connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}

// A wooden "tock": a low thump plus a click on top.
export function knock(at: number, pitch: number, volume: number) {
  tone(at, pitch, 0.12, volume, 'triangle', pitch * 0.55);
  noise(at, 0.04, volume * 0.8, 'bandpass', pitch * 6);
}

// Play notes one after another.
export function melody(at: number, notes: number[], gap: number, length: number, volume: number, type: OscillatorType = 'triangle') {
  notes.forEach((frequency, index) => {
    tone(at + index * gap, frequency, length, volume, type);
  });
}
