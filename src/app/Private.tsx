import { useEffect } from "react";
import { Gate } from "../auth/Gate";
import { Personal, personalPages } from "./Personal";
import { Shell } from "./Shell";

/** «#entrar/clan/ID»: después de iniciar sesión se vuelve a donde se estaba. */
function Return({ to }: { to: string }) {
  useEffect(() => {
    location.replace("#" + to);
  }, [to]);
  return null;
}
export function Private({
  page,
  id,
  extra,
}: {
  page: string;
  id: string;
  extra: string;
}) {
  const known = personalPages.includes(page) ? page : "inicio";
  return (
    <Gate>
      {(member) =>
        page === "entrar" ? (
          <Return to={[id || "inicio", extra].filter(Boolean).join("/")} />
        ) : (
          <Shell
            page={known}
            token={known === "clanes" && id ? id : undefined}
            footer={known === "inicio"}
          >
            <Personal {...member} page={known} id={id} extra={extra} />
          </Shell>
        )
      }
    </Gate>
  );
}
