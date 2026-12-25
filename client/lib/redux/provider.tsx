"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/lib/redux/store";

export function ReduxProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AppStore | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setStore(makeStore()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!store) return <div className="min-h-dvh" aria-busy="true" />;
  return <Provider store={store}>{children}</Provider>;
}
