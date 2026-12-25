"use client";

import { GlassButton, GlassSheet } from "@zakisheriff/liquid-glass";
import { useRef, useState } from "react";
import { countries } from "@/lib/content/countries";
import { site } from "@/lib/site";

/** Turns a two-letter country code into its flag emoji. */
function flag(code: string): string {
  return String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));
}

/** Dragging the list scrolls it; without this the sheet would take the drag and move instead. */
function keepDrags(list: HTMLUListElement | null) {
  const stop = (event: Event) => event.stopPropagation();
  list?.addEventListener("pointerdown", stop);
  return () => list?.removeEventListener("pointerdown", stop);
}

/** How many people use the site. Pressing the country count lists the countries. */
export function UsageLine() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <p className="hero__usage">
        Used by <strong>{site.usage.people}</strong> people in{" "}
        <button
          ref={opener}
          type="button"
          className="hero__countries"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          {site.usage.countries} countries
        </button>
      </p>
      <GlassSheet open={open} onClose={close} aria-label="Countries and territories">
        <div className="countries">
          <GlassButton type="button" className="countries__done" onClick={close}>
            Done
          </GlassButton>
          <ul ref={keepDrags} tabIndex={0} aria-label="Countries and territories">
            {countries.map(([code, name]) => (
              <li key={code}>
                <span aria-hidden="true">{flag(code)}</span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </GlassSheet>
    </>
  );
}
