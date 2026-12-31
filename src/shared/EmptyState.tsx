import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
/** Un estandarte sin teñir con el hueco donde irá el emblema. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="emptyState">
      <div className="blankBanner" aria-hidden="true">
        <span>
          <Icon />
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </section>
  );
}
