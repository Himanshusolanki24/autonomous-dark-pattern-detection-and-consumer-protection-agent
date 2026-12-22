"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { DeleteAccount } from "@/components/settings/DeleteAccount";
import { Passkeys } from "@/components/settings/Passkeys";
import { Profile } from "@/components/settings/Profile";
import { PageHeader } from "@/components/ui/case";

/** Rules that are built in. They are listed here because people look for them here. */
const ALWAYS = [
  ["It asks before the last click", "A cancellation never goes through without your yes."],
  ["Screenshots are deleted after 7 days", "Personal details it recognises are covered before a screenshot is saved."],
  ["It cannot buy anything", "No purchases, new subscriptions or password changes."],
];

function Section({ title, copy, index, children }: { title: string; copy?: string; index: number; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 24, delay: 0.05 + index * 0.06 }}
      className="panel p-6 sm:p-7"
    >
      <h2 className="text-[21px] font-semibold tracking-[-0.025em]">{title}</h2>
      {copy && <p className="mt-1 text-zinc-500">{copy}</p>}
      <div className="mt-5">{children}</div>
    </motion.section>
  );
}

export default function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-3.5">
      <PageHeader title="Settings" />
      <Section title="You" index={0}>
        <Profile />
      </Section>
      <Section title="Passkeys" copy="Sign in with your face, fingerprint or device PIN." index={1}>
        <Passkeys />
      </Section>
      <Section title="Always on" copy="These protect you, so nobody can switch them off." index={2}>
        <ul className="space-y-4">
          {ALWAYS.map(([title, copy]) => (
            <li key={title} className="flex gap-3.5">
              <Lock size={18} className="mt-1 shrink-0 text-brand" aria-hidden="true" />
              <p>
                <strong className="block font-semibold">{title}</strong>
                <span className="text-zinc-500">{copy}</span>
              </p>
            </li>
          ))}
        </ul>
        <Link href="/privacy" className="mt-5 inline-block font-medium text-brand hover:underline">
          What we keep, and for how long
        </Link>
      </Section>
      <Section title="Leave TrapKiller" copy="Leaving should be as easy as joining. That goes for us too." index={3}>
        <DeleteAccount />
      </Section>
    </div>
  );
}
