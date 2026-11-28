"use client";

import Link from "next/link";
import { GlassButton, GlassInput } from "@zakisheriff/liquid-glass";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSongSearch } from "@/hooks/useSongSearch";
import { SEARCH_INPUT_ID } from "@/lib/search/constants";
import { MAX_QUERY_LENGTH } from "@/lib/search/detect";
import { site } from "@/lib/site";
import { FeedbackLinks } from "./FeedbackLinks";
import { DemoVideo } from "./DemoVideo";
import { SearchResults } from "./SearchResults";
import { SiteLockup } from "./SiteLockup";
import { SiteLogo } from "./SiteLogo";


/** What the search box accepts. Also its accessible name at every screen size. */
const FIELD_LABEL = "Song name, artist, music link or ISRC";

interface SongFinderProps {
  /** Server-rendered `<h1>` so the headline is in the initial HTML. */
  headline: ReactNode;
}

/**
 * The interactive top of the page: the hero on the left and the universal
 * search panel on the right, mirroring the two-column reference layout.
 */
export function SongFinder({ headline }: SongFinderProps) {
  const search = useSongSearch();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const messageId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  // GlassInput's press effect clears the text selection and blocks `selectstart`
  // on every touch in the field. iOS needs that caret/selection to show its
  // Paste / Select callout, so a touch on the text itself never reaches it.
  // Stop those touches here, before they get to the field.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const keepNativeEditing = (event: PointerEvent) => {
      if (event.target instanceof HTMLInputElement) event.stopPropagation();
    };
    form.addEventListener("pointerdown", keepNativeEditing, true);
    return () => form.removeEventListener("pointerdown", keepNativeEditing, true);
  }, []);

  const tracks = search.result?.tracks ?? [];
  // The first recording is open by default; picking another one moves the selection.
  const selected = tracks.find((track) => track.id === pickedId) ?? tracks[0] ?? null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (search.canSubmit) search.submit();
  }

  return (
    <div className="split">
      {/*
        The search panel comes first in the page's source so that keyboard and
        screen-reader users reach the search box before the demo player's
        controls. CSS `order` puts the hero back on the left (and on top on phones).
      */}
      <section className="panel" aria-labelledby="panel-heading">
        <h2 className="panel__heading" id="panel-heading">
          {site.name}
        </h2>

        <form ref={formRef} className="search" role="search" onSubmit={handleSubmit} noValidate>
          <GlassInput
            id={SEARCH_INPUT_ID}
            className={`field${search.inputError ? " field--error" : ""}`}
            type="search"
            name="q"
            value={search.query}
            onChange={(event) => search.setQuery(event.target.value)}
            onClear={search.clear}
            placeholder="Song name, artist, link or ISRC"
            maxLength={MAX_QUERY_LENGTH * 4}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            inputMode="search"
            aria-label={FIELD_LABEL}
            aria-invalid={search.inputError ? true : undefined}
            aria-describedby={messageId}
          />

          <p className="search__message" id={messageId} role="alert">
            {search.inputError}
          </p>

          <GlassButton
            type="submit"
            variant="filled"
            className="search__submit"
            aria-disabled={!search.canSubmit}
          >
            Search
          </GlassButton>

          <GlassButton variant="clear" className="search__help" href="#how-it-works">
            How does it work?
          </GlassButton>
        </form>

        {/* On phones the demo sits under the search box until there are results to show. */}
        {search.status === "idle" && !search.result && <DemoVideo className="demo--panel" />}

        <SearchResults
          search={search}
          selectedId={selected?.id ?? null}
          onSelect={setPickedId}
        />

        <FeedbackLinks className="panel__feedback" />

        <p className="panel__byline">
          <span>by</span>
          <a href={site.publisher.url} target="_blank" rel="noopener">
            {site.publisher.name}
          </a>
        </p>
      </section>
      <div className="split__divider" aria-hidden="true" />

      <section className="hero" aria-labelledby="hero-headline">
        <div className="hero__inner">
          <Link className="hero__logo" href="/" aria-label={`${site.name} home`}>
            <SiteLogo size={60} priority />
          </Link>
          <p className="hero__wordmark">
            <SiteLockup />
          </p>
          {headline}
          <DemoVideo className="demo--hero" />
          <FeedbackLinks className="hero__feedback" />
        </div>
      </section>

    </div>
  );
}
