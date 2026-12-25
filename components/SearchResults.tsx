"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "@/hooks/useCopy";
import type { SongSearch } from "@/hooks/useSongSearch";
import type { Track } from "@/lib/music/types";
import { ResultItem } from "./ResultItem";

interface SearchResultsProps {
  search: SongSearch;
  selectedId: string | null;
  onSelect: (trackId: string) => void;
}

/** Slightly longer than the CSS transition on `.result__reveal`. */
const COLLAPSE_MS = 420;

function Skeleton() {
  return (
    <ul className="results__list" aria-hidden="true">
      {[0, 1, 2].map((row) => (
        <li className="skeleton" key={row}>
          <span className="skeleton__art" />
          <span className="skeleton__lines">
            <span className="skeleton__line" />
            <span className="skeleton__line" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function statusText(search: SongSearch): string {
  if (search.status === "loading") return "Searching…";
  // Errors are announced by the alert below, so they are not repeated here.
  if (search.status !== "success" || !search.result) return "";
  const count = search.result.tracks.length;
  if (count === 0) return "No songs found.";
  const noun = count === 1 ? "recording" : "recordings";
  return `Showing ${count} ${noun} from ${search.result.provider.name}.`;
}

/** The line above the results. Plain searches need none. */
function noteFor(result: NonNullable<SongSearch["result"]>): string | null {
  if (result.notice) return result.notice;
  if (result.approximate) return "No exact match. Showing the closest results";
  if (result.kind === "text") return null;
  if (result.kind === "isrc") return `Recordings with ISRC ${result.query}`;
  return "Exact match for your Spotify link";
}

export function SearchResults({ search, selectedId, onSelect }: SearchResultsProps) {
  const { state: copyState, copy } = useCopy();

  // The row being left stays mounted just long enough to animate shut.
  const [closingId, setClosingId] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  // One shared player, so only one preview clip is ever playing.
  const player = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [failedPreviewId, setFailedPreviewId] = useState<string | null>(null);
  const tracksNow = search.result?.tracks ?? [];
  const activePlayingId = tracksNow.some((track) => track.id === playingId) ? playingId : null;

  // Silence the clip when its recording leaves the list or the page is left.
  useEffect(() => {
    if (activePlayingId === null) player.current?.pause();
  }, [activePlayingId]);
  useEffect(() => () => player.current?.pause(), []);

  function stopPreview() {
    player.current?.pause();
    setPlayingId(null);
  }

  function togglePreview(track: Track) {
    if (activePlayingId === track.id) {
      stopPreview();
      return;
    }
    if (!track.previewUrl) return;
    player.current ??= new Audio();
    const audio = player.current;
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => {
      setPlayingId(null);
      setFailedPreviewId(track.id);
    };
    audio.src = track.previewUrl;
    setFailedPreviewId(null);
    setPlayingId(track.id);
    // Preview links expire after a while; a refused or blocked play is reported, not ignored.
    void audio.play().catch(() => {
      setPlayingId(null);
      setFailedPreviewId(track.id);
    });
  }

  function select(trackId: string) {
    if (trackId !== selectedId) {
      stopPreview();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      setClosingId(selectedId);
      closeTimer.current = setTimeout(() => setClosingId(null), COLLAPSE_MS);
    }
    onSelect(trackId);
  }
  const { status, result } = search;
  const tracks = result?.tracks ?? [];
  const loading = status === "loading";
  const note = result ? noteFor(result) : null;
  const fromSpotify = result?.provider.id === "spotify";

  let copyAnnouncement = "";
  if (copyState) {
    copyAnnouncement = copyState.ok
      ? "Copied to clipboard."
      : "Copying failed. Select the code and copy it manually.";
  }

  if (status === "idle" && !result) {
    return <div className="visually-hidden" role="status" aria-live="polite" />;
  }

  return (
    <section className="results" aria-label="Search results" aria-busy={loading}>
      <p className="visually-hidden" role="status" aria-live="polite">
        {statusText(search)}
      </p>
      <p className="visually-hidden" role="status" aria-live="polite">
        {copyAnnouncement}
      </p>

      {status === "error" && (
        <div className="results__error" role="alert">
          <strong>We couldn&apos;t complete that search</strong>
          <p>{search.error}</p>
        </div>
      )}

      {loading && tracks.length === 0 && <Skeleton />}

      {status !== "error" && result && tracks.length === 0 && !loading && (
        <div className="results__empty">
          <strong>No songs found</strong>
          <p>
            Check the spelling, add the artist name, or paste the song&apos;s link from Spotify, Apple
            Music, YouTube, Deezer or SoundCloud instead.
          </p>
        </div>
      )}

      {status !== "error" && result && tracks.length > 0 && (
        <>
          {(note || fromSpotify) && (
            <div className="results__status">
              <span>{note}</span>
              {/* Spotify's terms ask for attribution wherever its data is shown. */}
              {fromSpotify && <span>Data from {result.provider.name}</span>}
            </div>
          )}

          <ul className="results__list">
            {tracks.map((track, index) => (
              <ResultItem
                key={track.id}
                track={track}
                provider={result.provider}
                selected={track.id === selectedId}
                closing={track.id === closingId && track.id !== selectedId}
                onSelect={() => select(track.id)}
                copyState={copyState}
                onCopy={(text, key) => void copy(text, key)}
                playing={track.id === activePlayingId}
                previewFailed={track.id === failedPreviewId}
                onTogglePreview={() => togglePreview(track)}
                priority={index < 4}
              />
            ))}
          </ul>

          {result.nextOffset !== null && (
            <GlassButton
              type="button"
              variant="clear"
              className="results__more"
              onClick={search.loadMore}
              aria-disabled={search.loadingMore}
              disabled={search.loadingMore}
            >
              {search.loadingMore ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Loading more…
                </>
              ) : (
                "Show more results"
              )}
            </GlassButton>
          )}
          {search.loadMoreError && (
            <p className="search__message" role="alert">
              {search.loadMoreError}
            </p>
          )}
        </>
      )}
    </section>
  );
}
