import { useSyncExternalStore } from "react";

/** Chrome, Edge and Android browsers send this when the site can be installed. */
type InstallEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface Window {
    installEvent?: InstallEvent | null;
  }
}

/** "prompt" can ask right away. The others add the app from the browser's own menu. */
export type InstallWay = "prompt" | "android" | "iphone" | "mac" | null;

/** True when the site was opened from its icon rather than in a browser tab. */
function isInstalled(): boolean {
  return (
    Boolean(window.matchMedia?.("(display-mode: standalone)").matches) ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** `null` when the app is already open, or this browser has no way to install it. */
export function installWay(): InstallWay {
  if (isInstalled()) return null;
  if (window.installEvent) return "prompt";
  const agent = navigator.userAgent;
  if (agent.includes("Android")) return "android";
  const isMac = agent.includes("Macintosh");
  // iPads say they are Macs, but only iPads have a touch screen.
  if (/iPhone|iPad/.test(agent) || (isMac && navigator.maxTouchPoints > 1)) return "iphone";
  if (isMac && agent.includes("Safari/") && !/Chrom|Edg|Firefox/.test(agent)) return "mac";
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
