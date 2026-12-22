// Security: the limits, who sees what, and what can still go wrong.

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading } from "@/components/home/Heading";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION, REPO } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { Walls } from "./Walls";
import w from "./security.module.css";

const SEES: { what: string; device: string; server: string; others: string }[] = [
  {
    what: "Checking a page with the extension",
    device: "Reads the page",
    server: "Nothing",
    others: "Nothing",
  },
  {
    what: "Cancelling with the extension",
    device: "Reads the pages and clicks",
    server: "Button names, if you ask for help. That it is cancelled, if it is on your list.",
    others: "Our language model gets those button names, with personal details hidden",
  },
  {
    what: "Scanning a link on this website",
    device: "Sends the link",
    server: "Opens the page and hides the details it recognises",
    others: "Our language model may get the text that is left",
  },
  {
    what: "A run in the cloud browser",
    device: "Sends the link and your yes",
    server: "Steers the browser and keeps the record",
    others: "TinyFish loads the page itself, so it can see it before anything is hidden",
  },
];

export function SecurityPage() {
  return (
    <Page>
      <section className={cn(s.wrap, page.intro)}>
        <h1 className={s.title}>
          Try to get past it. <span>Four limits stand between the agent and anything it should not do.</span>
        </h1>
        <Walls />
      </section>

      <Trail>
        <section id="permissions" className={cn(s.wrap, s.section)}>
          <Heading claim="What it may do." rest="A short list, held by the code that runs the browser rather than by a promise." />
          <div className={w.may}>
            <div>
              <h3>On its own</h3>
              <ul className={s.verbs}>
                <li>Read the page</li>
                <li>Click</li>
                <li>Type</li>
                <li>Scroll</li>
                <li>Wait</li>
              </ul>
            </div>
            <div data-yours>
              <h3>With your yes</h3>
              <ul className={s.verbs}>
                <li>Press the button that cancels</li>
              </ul>
            </div>
            <div>
              <h3>Never</h3>
              <ul className={s.verbs}>
                <li>
                  <s>Open a second tab</s>
                </li>
                <li>
                  <s>Reach a private network</s>
                </li>
                <li>
                  <s>See your other tabs</s>
                </li>
                <li>
                  <s>Read what you typed</s>
                </li>
              </ul>
            </div>
          </div>
          <Link href="/cancellation" className={s.textLink}>
            How it chooses a button
          </Link>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Who sees what." rest="It depends on how you use it. The extension shares the least." />
          <table className={w.sees}>
            <thead>
              <tr>
                <th scope="col">
                  <span className={s.srOnly}>What you do</span>
                </th>
                <th scope="col">Your device</th>
                <th scope="col">Our server</th>
                <th scope="col">Companies we use</th>
              </tr>
            </thead>
            <tbody>
              {SEES.map((row) => (
                <tr key={row.what}>
                  <th scope="row">{row.what}</th>
                  <td data-label="Your device">{row.device}</td>
                  <td data-label="Our server" data-none={row.server === "Nothing" || undefined}>
                    {row.server}
                  </td>
                  <td data-label="Companies we use" data-none={row.others === "Nothing" || undefined}>
                    {row.others}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/privacy" className={s.textLink}>
            Read the privacy policy
          </Link>
        </section>

        <section className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>
            What can still go wrong. <span>No tool like this is perfect.</span>
          </h2>
          <div>
            <details className={s.question} open>
              <summary>Can a personal detail slip through?</summary>
              <p>
                Yes. We hide things with a recognisable shape: emails, phone numbers, cards, ID numbers and names after a
                greeting. A postal address, or words inside an image, can get past that.
              </p>
            </details>
            <details className={s.question}>
              <summary>Can a page trick the agent into a wrong click?</summary>
              <p>
                It can waste its time. The agent may follow a button that leads nowhere, and then it hits its limit of 25 steps
                and stops. The last button still waits for you, and you see its exact name.
              </p>
            </details>
            <details className={s.question}>
              <summary>What if the site renames its cancel button?</summary>
              <p>
                The extension asks before any button that could end a subscription, whatever it is called. If it cannot tell what
                a button does, it stops and says so.
              </p>
            </details>
            <details className={s.question}>
              <summary>What if someone steals your database?</summary>
              <p>
                With a passkey there is no password in it, only a public key. If you chose a password, it is stored scrambled with
                scrypt and its own salt. Screenshots sit in separate private storage and are deleted after seven days.
              </p>
            </details>
            <details className={s.question}>
              <summary>I found a hole. Who do I tell?</summary>
              <p>
                Open an issue on{" "}
                <a href={`${REPO}/issues`} target="_blank" rel="noreferrer" className={cn(s.textLink, page.inline)}>
                  GitHub
                </a>
                . Issues are public, so describe where the problem is and leave out the steps to use it.
              </p>
            </details>
          </div>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Do not take our word for it." rest="The code is open, and the limits on this page are in it." />
          <a href={REPO} target="_blank" rel="noreferrer" className={s.textLink}>
            Read the source on GitHub
          </a>
        </section>

        <Close title="You hold the last key.">
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.primary}>
            Get the extension
          </a>
          <Link href="/#private" className={s.secondary}>
            Try a cancellation
          </Link>
        </Close>
      </Trail>
    </Page>
  );
}
