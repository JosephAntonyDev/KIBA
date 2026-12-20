import { test } from "node:test";
import assert from "node:assert/strict";
import { eventApi } from "../src/events/api";
import { create, type Draft } from "../src/events/application";
import { editEvent, resetEvent } from "../src/events/manage";
import { publicEvents } from "../src/landing/directory";

const draft: Draft = {
  title: "Copa",
  game: "mlbb",
  format: "cup",
  players: ["A", "B"],
  prizes: ["Oro"],
  qualifiers: 0,
};
test("La visibilidad es privada por defecto y se conserva al reiniciar", () => {
  const e = create(draft, "id");
  assert.equal(e.visibility, "private");
  const listed = editEvent(e, { ...e, visibility: "public" });
  assert.equal(resetEvent(listed).visibility, "public");
});
test("La edición envía visibilidad y revisión, sin campos de control", async () => {
  const event = create({ ...draft, visibility: "public" }, "id");
  const api = eventApi(
    async <T>(path: string, method?: string, body?: unknown) => {
      assert.equal(path, "/events/id");
      assert.equal(method, "PUT");
      assert.deepEqual(JSON.parse(JSON.stringify(body)), {
        title: "Copa",
        prizes: ["Oro"],
        game: "mlbb",
        cover: "shadow",
        visibility: "public",
        revision: 4,
      });
      return { data: event, revision: 5 } as T;
    },
  );
  await api.change("id", 4, { kind: "edit", event });
});
test("Explorar pagina sin credenciales del organizador", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.ok(url.endsWith("/v1/public/events?type=sorteos&before=13"));
    assert.equal(new Headers(init.headers).has("Authorization"), false);
    return Response.json({ items: [], next: null });
  });
  assert.deepEqual(
    await publicEvents("sorteos", 13, new AbortController().signal),
    { items: [], next: null },
  );
});
test("Combina búsqueda literal, juego y estado sin perder el cursor", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    const query = new URL(url, "https://kiba.test").searchParams;
    assert.deepEqual(Object.fromEntries(query), {
      type: "torneos",
      q: "Fénix & Sol",
      game: "mlbb",
      status: "En curso",
      before: "45",
    });
    return Response.json({ items: [], next: null });
  });
  await publicEvents("torneos", 45, new AbortController().signal, {
    q: "  Fénix & Sol ",
    game: "mlbb",
    status: "En curso",
  });
});
