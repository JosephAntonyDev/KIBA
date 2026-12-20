import type { ComponentPropsWithoutRef } from "react";
import { ArrowLeft } from "lucide-react";
type Variant = "primary" | "secondary" | "danger";
type Props = { variant?: Variant } & (
  | (ComponentPropsWithoutRef<"a"> & { href: string })
  | (ComponentPropsWithoutRef<"button"> & { href?: never })
);

export function Action({
  variant = "primary",
  className = "",
  ...props
}: Props) {
  const style = "action " + variant + " " + className;
  if (props.href !== undefined) return <a {...props} className={style} />;
  return <button {...props} className={style} />;
}

export function Back({ eventId }: { eventId?: string }) {
  return (
    <Action
      className="back"
      variant="secondary"
      href={eventId ? "#evento/" + eventId : "#inicio"}
    >
      <ArrowLeft />
      {eventId ? "Volver al evento" : "Volver al inicio"}
    </Action>
  );
}
