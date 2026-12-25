import { useSyncExternalStore } from "react";

/** Chrome, Edge and Android browsers send this when the site can be installed. */
type InstallEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface Window {
    installEvent?: InstallEvent | null;
  }
}

/** "prompt" can ask right away. The others add the app from the browser's own menu. */
export type InstallWay = "prompt" | "android" | "iphone" | null;

/** True when the site was opened from its icon rather than in a browser tab. */
function isInstalled(): boolean {
  return (
    Boolean(window.matchMedia?.("(display-mode: standalone)").matches) ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** `null` when the app is already open, and on computers: the app is for phones and tablets. */
export function installWay(): InstallWay {
  if (isInstalled()) return null;
  const agent = navigator.userAgent;
  if (agent.includes("Android")) return window.installEvent ? "prompt" : "android";
  // iPads say they are Macs, but only iPads have a touch screen.
  if (/iPhone|iPad/.test(agent) || (agent.includes("Macintosh") && navigator.maxTouchPoints > 1)) return "iphone";
  return null;
}

function watch(onChange: () => void): () => void {
  const onInstalled = () => {
    window.installEvent = null;
    onChange();
  };
  window.addEventListener("installchange", onChange);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    window.removeEventListener("installchange", onChange);
    window.removeEventListener("appinstalled", onInstalled);
  };
}

export const useInstallWay = (): InstallWay => useSyncExternalStore(watch, installWay, () => null);

export async function askToInstall(): Promise<void> {
  const event = window.installEvent;
  // Each event can only ask once. The browser sends a new one if the visitor says no.
  window.installEvent = null;
  window.dispatchEvent(new Event("installchange"));
  await event?.prompt();
}
