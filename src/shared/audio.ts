let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;
/** El audio es opcional: algunos navegadores lo bloquean y nada depende de él. */
function play(run: (ctx: AudioContext) => void) {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
    run(context);
  } catch {
    /* Sin sonido se sigue igual. */
  }
}
function note(
  ctx: AudioContext,
  hz: number,
  delay: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  const osc = ctx.createOscillator();
  const envelope = ctx.createGain();
  const t = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t);
  envelope.gain.setValueAtTime(0, t);
  envelope.gain.linearRampToValueAtTime(volume, t + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(envelope).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}
/** Golpe seco de madera. */
function tap(
  ctx: AudioContext,
  delay: number,
  tone: number,
  volume: number,
  out: AudioNode = ctx.destination,
) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 6;
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = tone;
  filter.Q.value = 3.5;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(out);
  source.start(ctx.currentTime + delay);
}
/** Un golpe por clavo, en segundos. Devuelve cómo callarlos. */
export function ticks(times: number[]) {
  let master: GainNode | undefined;
  play((ctx) => {
    master = ctx.createGain();
    master.connect(ctx.destination);
    let last = -1;
    for (const at of times) {
      if (at - last < 0.045) continue;
      last = at;
      tap(ctx, at, 1900, 0.55, master);
    }
  });
  return () => master?.disconnect();
}
export const drop = () => play((ctx) => tap(ctx, 0, 620, 0.9));
export const knock = () =>
  play((ctx) => {
    for (const at of [0, 0.16, 0.32]) note(ctx, 92, at, 0.2, 0.09, "triangle");
  });
export function sound(effect: "win" | "pick" | "mute" | "prepare") {
  if (effect === "mute") {
    void context?.close().catch(() => {});
    context = noise = undefined;
    return;
  }
  play((ctx) => {
    if (effect === "prepare") return;
    const notes =
      effect === "win" ? [392, 493.88, 587.33, 783.99] : [440, 554.37];
    notes.forEach((hz, i) =>
      note(ctx, hz, i * 0.105, effect === "win" ? 0.85 : 0.24, 0.045),
    );
  });
}
