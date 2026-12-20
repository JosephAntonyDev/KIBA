let context: AudioContext | undefined;
function note(hz: number, delay: number, duration: number, volume: number) {
  if (!context) return;
  const ctx = context;
  const osc = ctx.createOscillator();
  const envelope = ctx.createGain();
  const t = ctx.currentTime + delay;
  osc.frequency.setValueAtTime(hz, t);
  envelope.gain.setValueAtTime(0, t);
  envelope.gain.linearRampToValueAtTime(volume, t + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(envelope).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}
export function sound(effect: "spin" | "win" | "pick" | "mute" | "prepare") {
  try {
    if (effect === "mute") {
      void context?.close();
      context = undefined;
      return;
    }
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
    if (effect === "prepare") return;
    if (effect === "spin") {
      // A soft pentatonic pulse slows with the wheel.
      let delay = 0;
      for (let i = 0; i < 17; i++) {
        note([392, 440, 523, 587, 659][i % 5], delay, 0.16, 0.031);
        delay += 0.1 + 0.001 * i * i;
      }
    } else {
      const notes =
        effect === "win" ? [392, 493.88, 587.33, 783.99] : [440, 554.37];
      notes.forEach((hz, i) =>
        note(hz, i * 0.105, effect === "win" ? 0.85 : 0.24, 0.045),
      );
    }
  } catch {
    /* Audio is optional on browsers with playback restrictions. */
  }
}
