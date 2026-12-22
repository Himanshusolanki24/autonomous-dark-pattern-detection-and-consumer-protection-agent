// Cancellation: how the agent gets to the last button, and why it stops there.

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading } from "@/components/home/Heading";
import { Roll } from "@/components/home/Roll";
import { Scrub } from "@/components/home/Scrub";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { ButtonSorter } from "./ButtonSorter";
import { Untangle } from "./Untangle";
import c from "./cancellation.module.css";

const LIMITS = [
  { figure: "25", copy: "steps at most. A site that goes round in circles runs out of agent before you run out of patience." },
  { figure: "10", copy: "minutes to answer. After that the request expires, and an old yes cannot be used." },
  { figure: "4", copy: "things it can do on a page: click, type, scroll and wait." },
];

export function CancellationPage() {
  return (
    <Page>
      <Untangle>
        <h1 className={s.title}>
          Cancelling should not take stamina.{" "}
          <span>The agent goes through the screens. You make the one decision that counts.</span>
        </h1>
        <div className={s.actions}>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.primary}>
            Get the extension
          </a>
          <Link href="/#private" className={s.secondary}>
            See it in your own tab
          </Link>
        </div>
      </Untangle>

      <Trail>
        <section className={cn(s.wrap, s.section)}>
          <Heading
            claim="It reads the button, not the design."
            rest="Big and bright means nothing to it. This is the extension’s own code, sorting labels in your browser."
          />
          <ButtonSorter />
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Then it waits." rest="At the last button there are three ways this can go, and none of them is a surprise." />
          <div className={c.endings}>
            <div data-end="yes">
              <h3>You say yes</h3>
              <ul>
                <li>It presses that one button.</li>
                <li>It reads the next page for proof that you are out.</li>
                <li>If the page does not say so, the run is marked as not confirmed.</li>
                <li>It saves a screenshot either way.</li>
              </ul>
            </div>
            <div data-end="no">
              <h3>You say no</h3>
              <ul>
                <li>Nothing is pressed.</li>
                <li>The run ends.</li>
                <li>Your subscription stays as it was.</li>
              </ul>
            </div>
            <div data-end="none">
              <h3>You say nothing</h3>
              <ul>
                <li>Silence is not a yes.</li>
                <li>The request expires.</li>
                <li>Start again whenever you like.</li>
              </ul>
            </div>
          </div>
          <Link href="/audit" className={s.textLink}>
            What gets written down
          </Link>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Built to give up." rest="An agent that never stops is its own kind of trap, so runs on our server have hard limits." />
          <div className={cn(s.record, c.limits)}>
            {LIMITS.map((item) => (
              <div key={item.figure}>
                <Scrub from={0.98} to={0.6}>
                  <Roll value={item.figure} />
                </Scrub>
                <p className={s.recordCopy}>{item.copy}</p>
              </div>
            ))}
          </div>
          <Link href="/security" className={s.textLink}>
            The full safety model
          </Link>
        </section>

        <section className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>
            Where it cannot help. <span>Better to know before you start.</span>
          </h2>
          <dl className={page.facts}>
            <div>
              <dt>Phone, post or in person only</dt>
              <dd>If a company will not let you cancel on the web, there is no button to find.</dd>
            </div>
            <div>
              <dt>Sites that need your login</dt>
              <dd>Use the extension for these. It works in the tab where you are already signed in, so nobody asks for your password.</dd>
            </div>
            <div>
              <dt>Pages it cannot make sense of</dt>
              <dd>The extension stops and tells you. You can press the button yourself, or ask our server to look at the button names.</dd>
            </div>
            <div>
              <dt>Refunds and disputes</dt>
              <dd>
                It ends the subscription. For money already taken, talk to the company or, in India, the{" "}
                <a href="https://consumerhelpline.gov.in" target="_blank" rel="noreferrer" className={cn(s.textLink, page.inline)}>
                  National Consumer Helpline
                </a>{" "}
                on 1915.
              </dd>
            </div>
          </dl>
        </section>

        <Close title="One yes and out.">
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.primary}>
            Get the extension
          </a>
          <Link href="/dashboard" className={s.secondary}>
            Open TrapKiller
          </Link>
        </Close>
      </Trail>
    </Page>
  );
}
