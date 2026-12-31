import type { Http } from "../shared/http";
import type { ShareLinks } from "./ports";

export function eventLinks(http: Http, id: string): ShareLinks {
  const path = "/events/" + id + "/share";
  return {
    current: async () => (await http<{ token: string | null }>(path)).token,
    enable: async () => (await http<{ token: string }>(path, "POST")).token,
    revoke: () => http(path, "DELETE"),
  };
}
export function watchUrl(token: string) {
  return new URL("/#ver/" + token, location.origin).href;
}
export function profileWhatsAppUrl(username: string, origin: string) {
  const link = new URL("/#usuario/" + encodeURIComponent(username), origin);
  return (
    "https://wa.me/?text=" +
    encodeURIComponent(
      "Mira mi perfil de KIBA (@" + username + ")\n" + link.href,
    )
  );
}
export function whatsAppUrl(title: string, url: string) {
  return (
    "https://wa.me/?text=" +
    encodeURIComponent("Sigue «" + title + "» en vivo en KIBA 👀\n" + url)
  );
}
