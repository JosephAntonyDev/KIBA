import { test } from "node:test";
import assert from "node:assert/strict";
import {
  whatsAppUrl,
  eventLinks,
  profileWhatsAppUrl,
} from "../src/sharing/api";
import { apiClient } from "../src/shared/http";

test("WhatsApp comparte el perfil público y conserva el fragmento de la ruta", () => {
  const url = new URL(profileWhatsAppUrl("joseph_7", "https://kiba.example"));
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.hash, "");
  assert.ok(
    url.searchParams
      .get("text")
      ?.endsWith("https://kiba.example/#usuario/joseph_7"),
  );
});
test("WhatsApp conserva el título y la ruta completa de espectador", () => {
  const link = "https://kiba.example/#ver/123";
  const url = new URL(whatsAppUrl("Rōnin & Dragón #1", link));
  assert.equal(url.origin, "https://wa.me");
  assert.ok(url.searchParams.get("text")?.includes("Rōnin & Dragón #1"));
  assert.ok(url.searchParams.get("text")?.endsWith(link));
});
test("La gestión de enlaces usa la sesión del creador y requiere activación explícita", async (t) => {
  const methods: string[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      assert.equal(url, "/v1/events/123/share");
      assert.equal(
        new Headers(options.headers).get("authorization"),
        "Bearer test",
      );
      methods.push(options.method!);
      return options.method === "DELETE"
        ? new Response(null, { status: 204 })
        : Response.json({ token: options.method === "GET" ? null : "link" });
    },
  );
  const links = eventLinks(
    apiClient({ uid: "test", email: "", token: async () => "test" }, "/v1"),
    "123",
  );
  assert.equal(await links.current(), null);
  assert.equal(await links.enable(), "link");
  await links.revoke();
  assert.deepEqual(methods, ["GET", "POST", "DELETE"]);
});
