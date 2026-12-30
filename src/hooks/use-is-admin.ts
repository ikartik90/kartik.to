"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useFirstFoldSettled } from "@/hooks/use-first-fold-settled";

// False on the server and through hydration (a mismatch aborts it, #418), true once the session is read.
// Decides what to draw only; every mutation re-checks with `requireAdmin()`.

let signedIn = false;
let reading: Promise<void> | undefined;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Reads the session once for every caller; a failed read is tried again by the next one. */
function readSession() {
  reading ??= import("@/lib/auth/client")
    .then(({ authClient }) => authClient.getSession())
    .then(
      ({ data }) => {
        signedIn = !!data?.user;
        listeners.forEach((listener) => listener());
      },
      () => {
        reading = undefined;
      },
    );
}

/**
 * The sign-in code waits for the first fold, as only the author has a use for it; `now`, on a page that decides what
 * to open by the answer, it doesn't.
 */
export function useIsAdmin({ now = false } = {}): boolean {
  const settled = useFirstFoldSettled();
  const due = now || settled;
  useEffect(() => {
    if (due) readSession();
  }, [due]);
  return useSyncExternalStore(subscribe, () => signedIn, () => false);
}
