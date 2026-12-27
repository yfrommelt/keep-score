import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";
import { knownPlayers, type Game } from "./game";

export function useGames(): Game[] | undefined {
  return useLiveQuery(() => db.games.orderBy("updatedAt").reverse().toArray());
}

/** undefined while loading, null when the game does not exist. */
export function useGame(id: number): Game | null | undefined {
  return useLiveQuery(async () => (await db.games.get(id)) ?? null, [id]);
}

export function useKnownPlayers() {
  return knownPlayers(useGames() ?? []);
}

export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let active = true;

    // The browser releases the lock whenever the page is hidden
    async function acquire() {
      if (document.visibilityState !== "visible") {
        return;
      }
      try {
        const acquired = await navigator.wakeLock?.request("screen");
        if (active) {
          lock = acquired;
        } else {
          void acquired?.release();
        }
      } catch {
        // Refused by the system, for example on low battery
      }
    }

    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, []);
}

export type Theme = "auto" | "light" | "dark";

export function readTheme(): Theme {
  const stored = localStorage.getItem("theme");
  return stored === "light" || stored === "dark" ? stored : "auto";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", getComputedStyle(document.body).backgroundColor);
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  function cycleTheme() {
    const next = ({ auto: "light", light: "dark", dark: "auto" } as const)[
      theme
    ];
    localStorage.setItem("theme", next);
    applyTheme(next);
    setTheme(next);
  }

  return { theme, cycleTheme };
}
