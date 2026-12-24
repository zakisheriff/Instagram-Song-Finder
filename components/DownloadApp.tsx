"use client";

import { GlassAlert, GlassButton } from "@zakisheriff/liquid-glass";
import { useState, type ReactNode } from "react";
import { askToInstall, useInstallWay, type InstallWay } from "@/hooks/useInstallApp";
import { site } from "@/lib/site";
import { DownloadIcon, ShareIcon } from "./icons";

interface Guide {
  title: string;
  steps: ReactNode[];
}

/** Menus differ between versions, so the steps also say where to look when a button is missing. */
const GUIDES: Record<Exclude<InstallWay, "prompt" | null>, Guide> = {
  android: {
    title: "Add to Home Screen",
    steps: [
      <>
        Tap the <b>⋮</b> menu beside the address bar.
      </>,
      <>
        Tap <b>Add to Home Screen</b> or <b>Install App</b>.
      </>,
      <>
        Tap <b>Install</b> or <b>Add</b>.
      </>,
      <>
        Open <b>{site.shortName}</b> from your Home Screen.
      </>,
    ],
  },
  iphone: {
    title: "Add to Home Screen",
    steps: [
      <>
        Tap{" "}
        <b>
          <ShareIcon size={18} /> Share
        </b>
        . If you don&apos;t see it, open the menu beside the address bar first.
      </>,
      <>
        Tap <b>Add to Home Screen</b>. If you don&apos;t see it, tap <b>View More</b> first.
      </>,
      <>
        Tap <b>Add</b>.
      </>,
      <>
        Open <b>{site.shortName}</b> from your Home Screen.
      </>,
    ],
  },
  mac: {
    title: "Add to Dock",
    steps: [
      <>
        Click <b>File</b> in the menu bar at the top of the screen.
      </>,
      <>
        Click <b>Add to Dock</b>.
      </>,
      <>
        Click <b>Add</b>.
      </>,
      <>
        Open <b>{site.shortName}</b> from your Dock.
      </>,
    ],
  },
};

/**
 * "Download App" button. It asks the browser to install the site where that is
 * possible and shows the steps where it isn't. Nothing is rendered in the
 * installed app, or in a browser that can't install it.
 */
export function DownloadApp({ className }: { className?: string }) {
  const way = useInstallWay();
  const [open, setOpen] = useState(false);
  if (!way) return null;
  const guide = way === "prompt" ? null : GUIDES[way];

  return (
    <>
      <GlassButton
        type="button"
        variant="clear"
        className={className}
        icon={<DownloadIcon size={18} />}
        onClick={() => (guide ? setOpen(true) : void askToInstall())}
      >
        Download App
      </GlassButton>
      {guide && (
        <GlassAlert
          open={open}
          onClose={() => setOpen(false)}
          title={guide.title}
          message={
            <ol className="install-steps">
              {guide.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          }
        />
      )}
    </>
  );
}
