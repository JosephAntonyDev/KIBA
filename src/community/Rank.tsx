import { Shield } from "lucide-react";
import { teethPath } from "../brand/pattern";
import { roleNames, type Seat } from "./clanApi";
import "./clan.css";
export function Rank({ role }: { role: Seat["role"] }) {
  const count = role === "leader" ? 3 : role === "coleader" ? 2 : 1;
  return (
    <span className={"rank " + role}>
      {role === "captain" ? (
        <Shield />
      ) : (
        <svg
          viewBox={"0 0 " + count * 28 + " 20"}
          width={count * 12}
          aria-hidden="true"
        >
          {Array.from({ length: count }, (_, i) => (
            <path
              key={i}
              d={teethPath}
              transform={"translate(" + i * 28 + " 0)"}
              fill="currentColor"
            />
          ))}
        </svg>
      )}
      {roleNames[role]}
    </span>
  );
}
