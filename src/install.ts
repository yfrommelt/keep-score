import { useSyncExternalStore } from "react";

type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

let promptEvent: InstallPromptEvent | undefined;
const listeners = new Set<() => void>();

function setPromptEvent(event?: InstallPromptEvent) {
  promptEvent = event;
  listeners.forEach((listener) => listener());
}

// Registered at load time: the event can fire before React renders
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  setPromptEvent(event as InstallPromptEvent);
});
window.addEventListener("appinstalled", () => setPromptEvent());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const isInstalled =
  matchMedia("(display-mode: standalone)").matches ||
  ("standalone" in navigator && navigator.standalone === true);

// iPadOS presents itself as a Mac
const isIos =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

export function useInstallMethod(): "prompt" | "ios" | undefined {
  const event = useSyncExternalStore(subscribe, () => promptEvent);
  if (isInstalled) {
    return undefined;
  }
  return event ? "prompt" : isIos ? "ios" : undefined;
}

export function promptInstall() {
  // The browser accepts a single call per event
  void promptEvent?.prompt();
  setPromptEvent();
}
