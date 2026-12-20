import type { Subscribe } from "./ports";
import { apiBase } from "../shared/http";

export const subscribe: Subscribe = (token, show, status) => {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) {
    status("unavailable");
    return () => {};
  }
  const url = apiBase + "/public/" + token;
  let revision = 0,
    closed = false,
    timer = 0,
    stream: EventSource | undefined,
    controller: AbortController | undefined;
  function stop() {
    clearTimeout(timer);
    controller?.abort();
    stream?.close();
  }
  function unavailable() {
    closed = true;
    stop();
    status("unavailable");
  }
  function receive(version: number, data: object) {
    if (version > revision) {
      revision = version;
      show({
        ...data,
        id: token,
        owned: false,
      } as import("../events/model").Competition);
    }
    status("live");
  }
  async function recover() {
    stream?.close();
    clearTimeout(timer);
    status("offline");
    const attempt = (controller = new AbortController());
    try {
      const res = await fetch(url, {
        signal: attempt.signal,
        cache: "no-store",
      });
      if (attempt.signal.aborted) return;
      if (res.status === 404) return unavailable();
      if (res.ok) {
        const snapshot = await res.json();
        if (!attempt.signal.aborted) receive(snapshot.revision, snapshot.data);
      }
    } catch {
      /* Keep the last confirmed state while offline. */
    }
    if (!closed && !attempt.signal.aborted)
      timer = window.setTimeout(connect, 4500);
  }
  function connect() {
    stop();
    if (closed || document.hidden) return;
    if (!window.EventSource) return void recover();
    const source = (stream = new EventSource(url + "?live=1"));
    const watchdog = () => {
      clearTimeout(timer);
      timer = window.setTimeout(recover, 18000);
    };
    watchdog();
    source.onmessage = (message) => {
      watchdog();
      receive(Number(message.lastEventId), JSON.parse(message.data));
    };
    source.addEventListener("heartbeat", watchdog);
    source.addEventListener("renew", connect);
    source.addEventListener("unavailable", unavailable);
    source.onerror = recover;
  }
  document.addEventListener("visibilitychange", connect);
  window.addEventListener("online", connect);
  connect();
  return () => {
    closed = true;
    stop();
    document.removeEventListener("visibilitychange", connect);
    window.removeEventListener("online", connect);
  };
};
