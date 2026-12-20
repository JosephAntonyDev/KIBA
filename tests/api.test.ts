import { test } from "node:test";
import assert from "node:assert/strict";
import { apiClient } from "../src/shared/http";
import { eventApi } from "../src/events/api";
import { communityApi } from "../src/community/api";
const session = {
  uid: "test",
  email: "",
  token: async (refresh = false) => (refresh ? "fresh" : "initial"),
};
test("Renueva una vez y envía al sorteo únicamente la revisión", async (t) => {
  const auth: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "/v1/events/abc/draw");
    assert.deepEqual(JSON.parse(String(init.body)), { revision: 2 });
    auth.push(new Headers(init.headers).get("Authorization")!);
    return auth.length === 1
      ? new Response(null, { status: 401 })
      : Response.json({ revision: 3, data: { awards: [{ name: "Sun" }] } });
  });
  const result = await eventApi(apiClient(session, "/v1")).change("abc", 2, {
    kind: "draw",
  });
  assert.equal(result.data.awards[0].name, "Sun");
  assert.deepEqual(auth, ["Bearer initial", "Bearer fresh"]);
});
test("No repite un resultado en conflicto", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "Conflicto" }, { status: 409 }),
  );
  await assert.rejects(
    eventApi(apiClient(session)).change("id", 3, {
      kind: "results",
      matchId: "k2-0",
      winner: "A",
    }),
    /Conflicto/,
  );
  assert.equal(mock.mock.callCount(), 1);
});
test("Carga todas las páginas de clanes", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) =>
    Response.json(
      url.endsWith("?after=19")
        ? [{ data: { id: "20" } }]
        : Array.from({ length: 20 }, (_, id) => ({ data: { id: String(id) } })),
    ),
  );
  const clans = await communityApi(apiClient(session)).clans();
  assert.equal(clans.length, 21);
});
test("Guarda preferencias sin enviar datos de identidad", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const { revision, ...data } = JSON.parse(String(init.body));
    assert.deepEqual(data, {
      username: "sun_1",
      name: "Sun",
      cover: "gold",
      avatar: "ronin",
      bio: "",
      sound: false,
      favorites: ["mlbb"],
    });
    return Response.json({
      revision: revision + 1,
      data: { ...data, id: "me" },
    });
  });
  const next = await communityApi(apiClient(session)).update(
    {
      username: "sun_1",
      alias: "Sun",
      banner: "gold",
      avatar: "ronin",
      bio: "",
      sound: false,
      favorites: ["mlbb"],
    },
    3,
  );
  assert.equal(next.data.username, "sun_1");
  assert.equal(next.data.alias, "Sun");
  assert.equal(next.revision, 4);
});
