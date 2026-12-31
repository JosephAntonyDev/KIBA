import { useEffect, useRef } from "react";
import { animateInView, calm } from "./ticker";
import { wave, weave, type Standard } from "./weave";

const easeOut = (x: number) => 1 - (1 - x) ** 4;
/**
 * Estandarte de tela. Es decorativo: el nombre siempre va también como texto
 * en la página. `delay` retrasa el despliegue; sin él aparece ya desplegado.
 */
export function Cloth({
  name,
  logo,
  house,
  delay,
  phase = 0,
  still = false,
  className = "",
}: Standard & {
  delay?: number;
  phase?: number;
  still?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const box = element.parentElement!;
    const ctx = element.getContext("2d")!;
    const quiet = calm() || still;
    let cloth: HTMLCanvasElement | undefined;
    let size = { width: 0, height: 0, pad: 0, ratio: 1 };
    let alive = true,
      version = 0,
      begin = 0;
    const paint = (time: number) => {
      if (!cloth) return;
      begin ||= time;
      const open =
        delay === undefined || quiet
          ? 1
          : easeOut(Math.min(1, Math.max(0, (time - begin - delay) / 1100)));
      if (open <= 0) return;
      wave(ctx, cloth, {
        ...size,
        time: quiet ? 900 : time,
        phase,
        wind: quiet ? 0.45 : 1,
        open,
      });
    };
    async function resize() {
      const { width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const pad = Math.round(width * 0.11);
      const next = { width: width - pad * 2, height: height - pad, pad, ratio };
      const turn = ++version;
      const woven = await weave(
        { name, logo, house },
        next.width,
        next.height,
        ratio,
      ).catch(() => undefined);
      if (!alive || turn !== version || !woven) return;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      cloth = woven;
      size = next;
      if (quiet) paint(0);
    }
    const observer = new ResizeObserver(() => void resize());
    observer.observe(box);
    const stop = quiet ? undefined : animateInView(box, paint);
    return () => {
      alive = false;
      observer.disconnect();
      stop?.();
    };
  }, [name, logo, house, delay, phase, still]);
  return (
    <span className={"cloth " + className} aria-hidden="true">
      <canvas ref={canvas} />
    </span>
  );
}
