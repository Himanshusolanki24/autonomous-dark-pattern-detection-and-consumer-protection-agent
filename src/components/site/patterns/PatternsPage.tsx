// Patterns: the library behind the index on the landing page.

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading } from "@/components/home/Heading";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { PATTERNS, type Severity } from "./data";
import { NameIt } from "./NameIt";
import { PatternExplorer } from "./PatternExplorer";
import { Wall } from "./Wall";
import p from "./patterns.module.css";

const LEVELS: { level: Severity; copy: string }[] = [
  { level: "Medium", copy: "Leans on you, but leaves the way out in plain sight." },
  { level: "High", copy: "Costs you money, decides for you, or hides the exit." },
  { level: "Critical", copy: "The offer or the consent is not what it says it is." },
];

export function PatternsPage() {
  return (
    <Page>
      <section className={cn(s.wrap, page.intro)}>
        <h1 className={s.title}>
          You have read these before. <span>Thirteen tricks, each in the words a page would use on you.</span>
        </h1>
        <Wall />
      </section>

      <Trail>
        <section id="index" className={cn(s.wrap, s.section)}>
          <Heading claim="The library." rest="What each one sounds like, and why it works on people." />
          <PatternExplorer />
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Can you name it?" rest="Five lines. No score is kept once you leave." />
          <NameIt />
        </section>

        <section id="severity" className={cn(s.wrap, s.section)}>
          <Heading claim="Some do more damage." rest="Severity is about what a trick can cost you, not how sure we are that we found one." />
          <div className={p.levels}>
            {LEVELS.map(({ level, copy }) => (
              <div key={level} data-level={level}>
                <ul>
                  {PATTERNS.filter((pattern) => pattern.severity === level).map((pattern) => (
                    <li key={pattern.name}>{pattern.name}</li>
                  ))}
                </ul>
                <h3>{level}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>
            Found one? <span>Here is what you can do.</span>
          </h2>
          <dl className={page.facts}>
            <div>
              <dt>Save the words</dt>
              <dd>
                Paste them into the{" "}
                <Link href="/#try" className={cn(s.textLink, page.inline)}>
                  text checker
                </Link>{" "}
                and copy the result as a note.
              </dd>
            </div>
            <div>
              <dt>Check the whole page</dt>
              <dd>
                Give the{" "}
                <Link href="/scanner" className={cn(s.textLink, page.inline)}>
                  scanner
                </Link>{" "}
                a link, or let the extension look as you browse.
              </dd>
            </div>
            <div>
              <dt>Report it in India</dt>
              <dd>
                Call 1915 or use the{" "}
                <a href="https://consumerhelpline.gov.in" target="_blank" rel="noreferrer" className={cn(s.textLink, page.inline)}>
                  National Consumer Helpline
                </a>
                . Thirteen dark patterns are prohibited by the 2023 guidelines. That official list and ours overlap, but are not
                identical.
              </dd>
            </div>
          </dl>
        </section>

        <Close title="Now you see it.">
          <Link href="/scanner" className={s.primary}>
            Scan a page
          </Link>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.secondary}>
            Get the extension
          </a>
        </Close>
      </Trail>
    </Page>
  );
}
