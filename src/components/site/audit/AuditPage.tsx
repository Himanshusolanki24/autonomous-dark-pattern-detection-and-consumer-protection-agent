// Audit: what a run writes down, how the picture is taken, and when it goes.

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading, place } from "@/components/home/Heading";
import { Scrub } from "@/components/home/Scrub";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { Covered } from "./Covered";
import { Replay } from "./Replay";
import a from "./audit.module.css";

const DAYS = ["Saved", "1 day", "2 days", "3 days", "4 days", "5 days", "6 days", "Deleted"];

const KEPT = [
  "The page it started from and what it was asked to do",
  "Each trick it found, with the words",
  "Each click, in order, with the time",
  "Your yes or your no",
  "How it ended",
];

const NEVER = ["Passwords", "What you type in forms", "Cookies from your browser", "Your other tabs", "Your history"];

export function AuditPage() {
  return (
    <Page>
      <section>
        <Replay>
          <h1 className={s.title}>
            Every step leaves a line. <span>Pick one to read what was written down.</span>
          </h1>
        </Replay>
      </section>

      <Trail>
        <section className={cn(s.wrap, s.section)}>
          <Heading
            claim="Proof, minus your details."
            rest="At the end of a run it takes a screenshot. What it recognises as personal is covered before the picture exists."
          />
          <Covered />
          <p className={s.after}>
            It knows the shape of emails, cards, phone numbers and names after a greeting. A postal address has no fixed shape
            and can still show, so look before you share one.
          </p>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Seven days, then gone." rest="Long enough to settle an argument with a company. Not long enough to become a file on you." />
          <Scrub from={0.95} to={0.45}>
            <ol className={a.days}>
              {DAYS.map((day, i) => (
                <li key={day} style={place(i, DAYS.length)}>
                  <span aria-hidden="true" />
                  {day}
                </li>
              ))}
            </ol>
          </Scrub>
          <dl className={a.terms}>
            <div>
              <dt>Kept in private storage</dt>
              <dd>There is no public address for it.</dd>
            </div>
            <div>
              <dt>Opened with a two-minute link</dt>
              <dd>Made when you ask, and only for the account that owns the run.</dd>
            </div>
            <div>
              <dt>The written record stays</dt>
              <dd>Until you delete your account, which removes it straight away.</dd>
            </div>
          </dl>
        </section>

        <section id="recorded" className={cn(s.wrap, s.section)}>
          <Heading claim="Enough to check, not enough to hurt." rest="Both lists are short on purpose." />
          <div className={a.record}>
            <div>
              <h3>Written down</h3>
              <ul className={page.lines}>
                {KEPT.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Never written down</h3>
              <ul className={cn(s.verbs, a.never)}>
                {NEVER.map((item) => (
                  <li key={item}>
                    <s>{item}</s>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={s.linkRow}>
            <Link href="/activity" className={s.textLink}>
              See your own activity
            </Link>
            <Link href="/privacy" className={s.textLink}>
              Read the privacy policy
            </Link>
          </div>
        </section>

        <Close title="Keep the receipt.">
          <Link href="/dashboard" className={s.primary}>
            Open TrapKiller
          </Link>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.secondary}>
            Get the extension
          </a>
        </Close>
      </Trail>
    </Page>
  );
}
