"use client";

import { createContext, useContext, type Dispatch } from "react";
import type { Action, PutawayState } from "./putaway";

export const PutawayContext = createContext<{ state: PutawayState; dispatch: Dispatch<Action> } | null>(null);

export function usePutaway() {
  const value = useContext(PutawayContext);
  if (!value) throw new Error("usePutaway needs a PutawayContext provider");
  return value;
}
