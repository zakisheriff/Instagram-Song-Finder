/**
 * Opened from its Home Screen icon on a phone, the home page behaves like an
 * app: each tab shows its own page instead of scrolling one long page. The
 * page's HTML is the same either way. `data-app` and `data-view` on `<html>`
 * tell the stylesheet which parts to show.
 */
export type AppView = "home" | "how-it-works" | "faq";

/** Links that belong to a page other than the FAQ, which holds every remaining one. */
const VIEW_OF_HASH: Record<string, AppView> = {
  "": "home",
  "#how-it-works": "how-it-works",
  "#supported-links": "how-it-works",
};

export function viewOfHash(hash: string): AppView {
  return VIEW_OF_HASH[hash] ?? "faq";
}

/** Runs before anything is drawn, so the installed app never flashes the long page. */
export const MARK_INSTALLED_APP = `(function(d,v){if(!matchMedia("(display-mode: standalone)").matches&&navigator.standalone!==true)return;d.app="";d.view=v[location.hash]||"faq"})(document.documentElement.dataset,${JSON.stringify(VIEW_OF_HASH)})`;

/** The page the installed app is showing, or `null` where the site is one long page. */
export function currentView(): AppView | null {
  const { app, view } = document.documentElement.dataset;
  // Wider screens have no tab bar, so they always get the long page.
  if (app === undefined || !window.matchMedia("(max-width: 875px)").matches) return null;
  return (view as AppView | undefined) ?? "home";
}

export function setView(view: AppView): void {
  document.documentElement.dataset.view = view;
}
