// Detection: how a page is read, what counts as evidence, and where it falls short.

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading } from "@/components/home/Heading";
import { Once } from "@/components/home/Once";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { Reader } from "./Reader";
import { Wordless } from "./Wordless";
import d from "./detection.module.css";

export function DetectionPage() {
  return (
    <Page>
      <section className={cn(s.wrap, page.intro)}>
        <h1 className={s.title}>
          The trick is in the wording.{" "}
          <span>TrapKiller marks the exact phrase and says what it is doing to you.</span>
        </h1>
        <div className={s.actions}>
          <Link href="/scanner" className={s.primary}>
            Scan a page
          </Link>
          <Link href="/#try" className={s.secondary}>
            Check some text
          </Link>
        </div>
        <Reader />
      </section>

      <Trail>
        <section className={cn(s.wrap, s.section)}>
          <Heading
            claim="Three readers, one page."
            rest="The scanner on this website uses all three. Each has to bring proof before it can speak."
          />
          <Once>
            <ol className={d.readers}>
              <li>
                <h3>Phrase rules</h3>
                <p>
                  Know the wording companies already use. The extension has its own set, and runs it on your device without
                  sending the page anywhere.
                </p>
                <div className={d.proof}>
                  <p>
                    <mark className={s.sweep}>Last chance</mark> to keep your plan
                  </p>
                  <span>Needs the words</span>
                </div>
              </li>
              <li>
                <h3>Sentence model</h3>
                <p>
                  Reads each sentence for what it means, so a familiar trick in new words can still be caught. It stays quiet
                  unless it is at least 85% sure.
                </p>
                <div className={d.proof}>
                  <div className={d.gauge} aria-hidden="true">
                    <i />
                    <b>85%</b>
                  </div>
                  <span>Needs to be sure</span>
                </div>
              </li>
              <li>
                <h3>Language model</h3>
                <p>
                  An optional second look. It has to quote the page word for word, and a quote that is not on the page is
                  thrown away along with the finding.
                </p>
                <div className={d.proof}>
                  <p className={d.invented}>
                    <s>“Only 1 left in stock”</s>
                  </p>
                  <span>Not on the page, so not reported</span>
                </div>
              </li>
            </ol>
          </Once>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading
            claim="Some tricks never say a word."
            rest="A box ticked for you and a clock running down are marked too. Change this page and watch the findings follow."
          />
          <Wordless />
        </section>

        <section className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>
            It can be wrong. <span>So here is where to be careful.</span>
          </h2>
          <dl className={page.facts}>
            <div>
              <dt>A clean result is not a guarantee</dt>
              <dd>It means the wording matched nothing we know. A new trick can still get past.</dd>
            </div>
            <div>
              <dt>It reads text, not pictures</dt>
              <dd>Words inside an image or a video are not checked.</dd>
            </div>
            <div>
              <dt>A match is not a verdict</dt>
              <dd>“Only 2 left” may be true. TrapKiller tells you the page gives you no way to check it.</dd>
            </div>
            <div>
              <dt>You can correct it</dt>
              <dd>Mark a finding right or wrong in the app. With enough votes, the next scan takes that into account.</dd>
            </div>
          </dl>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Learn the tricks yourself." rest="One you can name is easier to walk past." />
          <Link href="/patterns" className={s.textLink}>
            Open the pattern library
          </Link>
        </section>

        <Close title="Read it before you click.">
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
