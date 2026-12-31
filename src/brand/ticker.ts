/** Un solo requestAnimationFrame para todas las telas. Solo corre con algo a la vista. */
type Frame = (time: number) => void;
const active = new Set<Frame>();
let request = 0;
function loop(time: number) {
  for (const frame of active) frame(time);
  request = active.size ? requestAnimationFrame(loop) : 0;
}
export const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ejecuta `frame` mientras el elemento esté en pantalla y la pestaña visible. */
export function animateInView(element: Element, frame: Frame) {
  let visible = false;
  const update = () => {
    if (visible && !document.hidden) {
      active.add(frame);
      request ||= requestAnimationFrame(loop);
    } else active.delete(frame);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      update();
    },
    { rootMargin: "40px" },
  );
  observer.observe(element);
  document.addEventListener("visibilitychange", update);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
    active.delete(frame);
  };
}
