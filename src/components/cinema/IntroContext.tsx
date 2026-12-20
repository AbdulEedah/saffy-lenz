"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface IntroState {
  /** True once the opening sequence has begun to open (or was skipped). Hero choreography waits for it. */
  ready: boolean;
  setReady: (ready: boolean) => void;
}

const IntroContext = createContext<IntroState>({ ready: true, setReady: () => {} });

export function IntroProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const value = useMemo(() => ({ ready, setReady }), [ready]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export function useIntro(): IntroState {
  return useContext(IntroContext);
}
