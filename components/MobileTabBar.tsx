"use client";

import { GlassNav } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { currentView, setView, viewOfHash, type AppView } from "@/lib/app-view";
import { afterScroll, announceTravel } from "@/lib/scroll";
import { HomeIcon, QuestionIcon, SearchIcon, StepsIcon } from "./icons";

interface MobileTabBarProps {
  /** Id of the search input to focus, when the current page has one. */
  searchInputId?: string;
}

type Tab = "home" | "search" | "how-it-works" | "faq";
type Section = Extract<Tab, "home" | "how-it-works" | "faq">;

/** The bar's tabs, left to right. */
const TABS: ReadonlyArray<{ tab: Tab; label: string; Icon: typeof HomeIcon }> = [
  { tab: "home", label: "Home", Icon: HomeIcon },
  { tab: "how-it-works", label: "How it works", Icon: StepsIcon },
  { tab: "faq", label: "Frequently asked questions", Icon: QuestionIcon },
  { tab: "search", label: "Search for a song", Icon: SearchIcon },
];

/** Sections of the home page, in the order they appear. */
const SECTION_IDS: ReadonlyArray<Exclude<Section, "home">> = ["how-it-works", "faq"];

/** A section counts as current once its top passes this fraction of the viewport. */
const ACTIVATION_LINE = 0.4;

function currentSection(): Section {
  const view = currentView();
  if (view) return view;
  let current: Section = "home";
  for (const id of SECTION_IDS) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= window.innerHeight * ACTIVATION_LINE) current = id;
  }
  return current;
}

/**
 * Bottom navigation shown on phones, with a tab for each part of the home page.
 * The highlighted tab follows what the visitor is looking at: the section in
 * view on the home page, or the search field while it has focus. In the
 * installed app each tab opens its own page instead (see lib/app-view.ts).
 */
export function MobileTabBar({ searchInputId }: MobileTabBarProps) {
  const router = useRouter();
  const onHome = Boolean(searchInputId);
  const [section, setSection] = useState<Section>("home");
  const [searching, setSearching] = useState(false);
  // The tab just tapped. It stays lit while the page scrolls or loads there, so
  // the highlight goes straight to it instead of passing every tab on the way.
  const [target, setTarget] = useState<Tab | null>(null);
  const release = useRef<() => void>(() => {});

  // Load the home page ahead of time so tapping a tab elsewhere opens it at once.
  useEffect(() => {
    router.prefetch("/");
  }, [router]);

  useEffect(() => () => release.current(), []);

  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setSection(currentSection()));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [onHome]);

  useEffect(() => {
    const input = searchInputId ? document.getElementById(searchInputId) : null;
    if (!input) return;
    const onFocus = () => setSearching(true);
    const onBlur = () => setSearching(false);
    input.addEventListener("focus", onFocus);
    input.addEventListener("blur", onBlur);
    return () => {
      input.removeEventListener("focus", onFocus);
      input.removeEventListener("blur", onBlur);
    };
  }, [searchInputId]);

  // Links and the back button switch pages in the installed app too.
  useEffect(() => {
    const follow = (url: URL | Location) => {
      if (!currentView() || url.pathname !== "/" || url.hash === "#main") return;
      showView(viewOfHash(url.hash));
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link && link.origin === window.location.origin && !link.target) follow(new URL(link.href));
    };
    const onHistory = () => follow(window.location);
    // Capture: the page must be showing before the link scrolls to its place on it.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onHistory);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onHistory);
    };
  }, []);

  /** Installed app only: swaps the page in place, starting from its top. */
  function showView(view: AppView) {
    setView(view);
    setSection(view);
    // Gives the top-right pill the look it needs there.
    announceTravel(view === "home");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  let active: Tab | null = null;
  if (onHome) active = searching ? "search" : section;
  if (target) active = target;

  /** Keeps `tab` lit until the scroll it started comes to rest. */
  function holdUntilScrollEnds(tab: Tab) {
    release.current();
    setTarget(tab);
    announceTravel(tab === "home" || tab === "search");
    release.current = afterScroll(() => setTarget(null));
  }

  /** Smooth unless the visitor has asked for reduced motion. */
  function scrollBehavior(): ScrollBehavior {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  function focusSearch() {
    if (!searchInputId) return;
    const input = document.getElementById(searchInputId);
    input?.scrollIntoView({ block: "center", behavior: scrollBehavior() });
    input?.focus({ preventScroll: true });
  }

  function open(tab: Tab) {
    // On another page the tab lights up at once and stays lit while the page loads.
    const inApp = currentView() !== null;
    const view = tab === "search" ? "home" : tab;
    if (!onHome) {
      if (inApp) setView(view);
      release.current();
      setTarget(tab);
      router.push(tab === "how-it-works" || tab === "faq" ? `/#${tab}` : "/");
      return;
    }
    if (inApp) {
      showView(view);
      history.replaceState(null, "", view === "home" ? "/" : `#${view}`);
      const input = document.getElementById(searchInputId!);
      if (tab === "search") input?.focus({ preventScroll: true });
      else input?.blur();
      return;
    }
    switch (tab) {
      case "home":
        holdUntilScrollEnds(tab);
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
        history.replaceState(null, "", "/");
        return;
      case "how-it-works":
      case "faq":
        holdUntilScrollEnds(tab);
        document.getElementById(tab)?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
        history.replaceState(null, "", `#${tab}`);
        return;
      case "search":
        holdUntilScrollEnds(tab);
        focusSearch();
    }
  }

  // The glass lens draws the filled icon wherever it covers a tab, so each
  // tab gives both looks and the bar picks between them.
  const items = TABS.map(({ label, Icon }) => ({
    label,
    icon: <Icon />,
    activeIcon: <Icon active />,
  }));

  return (
    <nav className="tabbar" aria-label="Sections">
      <GlassNav
        items={items}
        // With no tab current (a page outside the bar), the lens rests on Home.
        activeIndex={Math.max(0, TABS.findIndex(({ tab }) => tab === active))}
        onChange={(index) => open(TABS[index].tab)}
        showLabels={false}
        aria-label="Sections"
      />
    </nav>
  );
}
