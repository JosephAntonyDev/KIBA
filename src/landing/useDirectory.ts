import { useState, useEffect } from "react";
import type { Directory, Filter, Listing } from "./directory";

export function useDirectory(read: Directory, filter: Filter) {
  const [items, setItems] = useState<Listing[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [request, setRequest] = useState<{ before: number | null }>({
    before: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    read(filter, request.before, signal)
      .then((page) => {
        if (signal.aborted) return;
        setItems((prev) =>
          request.before === null ? page.items : prev.concat(page.items),
        );
        setNext(page.next);
        setState("ready");
      })
      .catch(() => {
        if (!signal.aborted) setState("error");
      });
    return () => controller.abort();
  }, [request, read, filter]);

  function loadMore() {
    setState("loading");
    setRequest({ before: next });
  }
  return { items, next, state, loadMore };
}
