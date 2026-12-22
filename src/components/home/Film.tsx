"use client";

// Plays silently while it is on screen. Anyone who prefers reduced motion gets
// the poster and a play button instead.
//
// The <video> is added after hydration. Browser extensions that control video tag
// every <video> they find in the page, and doing so before React starts is a
// hydration error. Until then the same box shows the poster.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import s from "./home.module.css";

const never = () => () => {};

export function Film() {
  const ready = useSyncExternalStore(never, () => true, () => false);
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause();
        else if (!stopped.current) el.play().catch(() => {});
      },
      { threshold: 0.35 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [ready]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    stopped.current = !el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className={s.film}>
      {ready ? (
        <video
          ref={video}
          src="/video/trapkiller.mp4"
          poster="/video/trapkiller-poster.jpg"
          width={1600}
          height={900}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label="Silent film with captions. TrapKiller finds the small grey cancel link on StreamVault, marks a guilt-trip offer and a false deadline, stops at the last button, and cancels after a person presses Approve."
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- a stand-in for the video's own poster
        <img src="/video/trapkiller-poster.jpg" width={1600} height={900} alt="" loading="lazy" />
      )}
      <button type="button" className={s.filmButton} onClick={toggle} aria-label={playing ? "Pause film" : "Play film"}>
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
