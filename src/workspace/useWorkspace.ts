import { useEffect, useState, useRef } from "react";
import type { Community, Settings } from "../community/repository";
import type { Events, Command } from "../events/repository";
import type { Draft } from "../events/application";
import type { Profile, Clan } from "../community/account";
import type { Competition } from "../events/model";
import type { Snapshot } from "../shared/snapshot";

export type Stores = { community: Community; events: Events };
type Data = {
  profile: Snapshot<Settings>;
  events: Snapshot<Competition>[];
  clans: Snapshot<Clan>[];
};
function replace<T extends { id: string }>(
  rows: Snapshot<T>[],
  next: Snapshot<T>,
) {
  return rows.some((x) => x.data.id === next.data.id)
    ? rows.map((x) => (x.data.id === next.data.id ? next : x))
    : [next, ...rows];
}
/** Datos de la cuenta. Sin `stores` no hay sesión y no se pide nada. */
export function useWorkspace(stores?: Stores) {
  const [data, set] = useState<Data>();
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    set(undefined);
    warn("");
    if (!stores) return;
    const { community, events } = stores;
    active.current = true;
    let stale = false;
    Promise.all([community.profile(), community.clans(), events.list()])
      .then(([profile, clans, events]) => {
        if (!stale) set({ profile, clans, events });
      })
      .catch(() => {
        if (!stale)
          warn(
            "No pudimos cargar tu cuenta. Revisa tu conexión o vuelve a iniciar sesión.",
          );
      });
    return () => {
      stale = true;
      active.current = false;
    };
  }, [stores]);
  async function run<T>(operation: () => Promise<T>) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    warn("");
    try {
      const result = await operation();
      if (active.current) return result;
    } catch (e) {
      warn(
        e instanceof Error &&
          !(e instanceof TypeError) &&
          !(e instanceof DOMException)
          ? e.message
          : "Conexión interrumpida. Actualiza para comprobar si se guardó.",
      );
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  if (!data || !stores) return { error };
  const { community, events } = stores;
  const { profile, clans, events: rows } = data;
  const user: Profile = { ...profile.data, clans: clans.map((x) => x.data) };
  return {
    error,
    busy,
    dismiss: () => warn(""),
    user,
    syncEvent: (next: Snapshot<Competition>) =>
      set((prev) => {
        const current = prev?.events.find(
          (row) => row.data.id === next.data.id,
        );
        return prev && current && current.revision < next.revision
          ? { ...prev, events: replace(prev.events, next) }
          : prev;
      }),
    events: rows.map((x) => x.data),
    update: (next: Profile) =>
      run(async () => {
        set({
          ...data,
          profile: await community.update(next, profile.revision),
        });
        return true;
      }),
    refreshClans: () =>
      run(async () => {
        const clans = await community.clans();
        set((prev) => (prev ? { ...prev, clans } : prev));
        return true;
      }),
    saveClan: (clan: Clan) =>
      run(async () => {
        const result = await community.saveClan(
          clan,
          clans.find((c) => c.data.id === clan.id)?.revision,
        );
        set({ ...data, clans: replace(clans, result) });
        return result.data;
      }),
    create: (draft: Draft) =>
      run(async () => {
        const next = await events.create(draft);
        set({ ...data, events: [next, ...rows] });
        return next.data;
      }),
    save: (id: string, command: Command) =>
      run(async () => {
        const next = await events.change(
          id,
          rows.find((x) => x.data.id === id)!.revision,
          command,
        );
        set({ ...data, events: replace(rows, next) });
        return next.data;
      }),
    remove: (id: string) =>
      run(async () => {
        await events.remove(id, rows.find((x) => x.data.id === id)!.revision);
        set({ ...data, events: rows.filter((x) => x.data.id !== id) });
        return true;
      }),
  };
}
