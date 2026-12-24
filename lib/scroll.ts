/** Sent on `window` when a button starts scrolling the page to one of its parts. */
const TRAVEL_EVENT = "pagetravel";

/** Tells the page where a scroll it is about to see will end. */
export function announceTravel(toHero: boolean) {
  window.dispatchEvent(new CustomEvent(TRAVEL_EVENT, { detail: { toHero } }));
}

/** Calls `onTravel` for every announced scroll. Returns a function that stops listening. */
export function onTravel(callback: (toHero: boolean) => void): () => void {
  const listener = (event: Event) => callback((event as CustomEvent<{ toHero: boolean }>).detail.toHero);
  window.addEventListener(TRAVEL_EVENT, listener);
  return () => window.removeEventListener(TRAVEL_EVENT, listener);
}

/** Calls `done` once the scroll that was just started comes to rest. Returns a function that cancels it. */
export function afterScroll(done: () => void): () => void {
  let timer = 0;
  const cancel = () => {
    window.clearTimeout(timer);
    window.removeEventListener("scrollend", finish);
  };
  function finish() {
    cancel();
    done();
  }
  // Browsers without `scrollend`, and taps that need no scroll, fall back to a timer.
  timer = window.setTimeout(finish, 1200);
  window.addEventListener("scrollend", finish);
  return cancel;
}
