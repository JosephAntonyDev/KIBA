import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import "./emptyState.css";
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
    <section className="panel emptyState">
      <Icon aria-hidden="true" />
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </section>
  );
}
