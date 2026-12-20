import { useState, useEffect, useRef } from "react";
import type { Criteria, Directory, Filter, Listing } from "./directory";

export function useDirectory(
  read: Directory,
  filter: Filter,
  criteria: Criteria,
) {
  const [items, setItems] = useState<Listing[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const current = useRef<AbortController | null>(null);
  function load(before: number | null) {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    read(filter, before, controller.signal, criteria)
      .then((page) => {
        if (controller.signal.aborted) return;
        setItems((prev) =>
          before === null ? page.items : prev.concat(page.items),
        );
        setNext(page.next);
        setState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });
  }
  useEffect(() => {
    setState("loading");
    setNext(null);
    setItems([]);
    const timer = window.setTimeout(
      () => load(null),
      criteria.q.trim() ? 300 : 0,
    );
    return () => {
      window.clearTimeout(timer);
      current.current?.abort();
    };
  }, [read, filter, criteria]);
  function loadMore() {
    setState("loading");
    load(next);
  }
  return { items, next, state, loadMore };
}
