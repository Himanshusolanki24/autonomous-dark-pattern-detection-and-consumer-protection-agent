// A pinned scene. Scrolling tips an offer page over and lifts it apart: what it
// shows, what it is doing, and the exit underneath.

import { cn } from "@/lib/utils";
import { Scrub } from "./Scrub";
import s from "./home.module.css";

export function Layers() {
  return (
    <Scrub pin className={s.layers}>
      <div className={s.layersPin}>
        <div className={s.layersText}>
          <h2 className={s.heading}>Take the page apart.</h2>
          <ol className={s.layersList}>
            <li>
              <strong>What it shows you</strong>
              <span>A free month and one big, friendly button.</span>
            </li>
            <li>
              <strong>What it is doing</strong>
              <span>A guilt-trip label and a deadline nobody can check.</span>
            </li>
            <li>
              <strong>The way out</strong>
              <span>One small link that was there all along.</span>
            </li>
          </ol>
        </div>

        <div className={s.layersScene} aria-hidden="true">
          <div className={s.layersStack}>
            <div className={cn(s.sheet, s.sheetExit)}>
              <span className={s.exitLink}>No thanks, cancel subscription</span>
              <span className={s.exitLine} />
            </div>
            <div className={cn(s.sheet, s.sheetTricks)}>
              <span className={s.trickButton}>Confirmshaming</span>
              <span className={s.trickNote}>False urgency</span>
            </div>
            <div className={cn(s.sheet, s.sheetPage)}>
              <p className={s.sheetBrand}>StreamVault</p>
              <p className={s.sheetTitle}>Wait, we&apos;d hate to see you go</p>
              <p className={s.sheetOffer}>1 month free</p>
              <span className={s.sheetButton}>Keep my benefits</span>
              <span className={s.sheetLink}>No thanks, cancel subscription</span>
              <span className={s.sheetNote}>Offer expires soon.</span>
            </div>
          </div>
        </div>
      </div>
    </Scrub>
  );
}
