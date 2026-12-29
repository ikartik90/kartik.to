"use client";

import { useEffect, useState } from "react";
import { loadSiteStyles } from "@/utils/site-styles";

type Scenes = typeof import("./bento-scenes");

let loaded: Scenes | undefined;
let loading: Promise<Scenes> | undefined;

function load() {
  loading ??= Promise.all([import("./bento-scenes"), loadSiteStyles()]).then(
    ([scenes]) => (loaded = scenes),
    (error) => {
      loading = undefined;
      throw error;
    },
  );
  return loading;
}

/** The tiles' scenes once they've arrived, fetched as the page comes to life. `onSettled` runs once they have, or failed. */
export function useBentoScenes(onSettled: () => void) {
  const [scenes, setScenes] = useState(() => loaded);
  useEffect(() => {
    let mounted = true;
    load()
      .then(
        (next) => mounted && setScenes(next),
        () => {},
      )
      .finally(onSettled);
    return () => {
      mounted = false;
    };
  }, [onSettled]);
  return scenes;
}
