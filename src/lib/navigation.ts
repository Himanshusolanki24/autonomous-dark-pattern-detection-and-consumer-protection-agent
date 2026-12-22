import type { LucideIcon } from "lucide-react";
import { Bot, CreditCard, Gauge, GraduationCap, History, House, ListChecks, Network, ScanSearch, Settings, ShieldCheck, Wallet } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

const MAIN: NavSection = {
  title: "Your account",
  items: [
    { href: "/dashboard", label: "Home", icon: House, description: "What is happening now" },
    { href: "/scanner", label: "Check a page", icon: ScanSearch, description: "Find the tricks on any page" },
    { href: "/agent", label: "Agent", icon: Bot, description: "Send it to cancel, and watch" },
    { href: "/tasks", label: "Cancellations", icon: ListChecks, description: "Every run and how it ended" },
    { href: "/connections", label: "Subscriptions", icon: Wallet, description: "What you pay for, and the extension" },
    { href: "/activity", label: "Activity", icon: History, description: "Each step the agent took" },
  ],
};

const MEMORY: NavSection = {
  title: "What it learned",
  items: [
    { href: "/sites", label: "Site ranking", icon: Gauge, description: "Which sites are hardest to leave" },
    { href: "/graph", label: "Pattern map", icon: Network, description: "Sites, tricks and the clicks that worked" },
    { href: "/learning", label: "Teach it", icon: GraduationCap, description: "Tell it when it got something wrong" },
  ],
};

/** In the sidebar, top to bottom. */
export const SIDEBAR: NavSection[] = [MAIN, MEMORY];

/** Everything the search box can open. */
export const NAV_SECTIONS: NavSection[] = [
  MAIN,
  MEMORY,
  {
    title: "More",
    items: [
      { href: "/settings", label: "Settings", icon: Settings, description: "Your name, passkeys and data" },
      { href: "/pricing", label: "Plans", icon: CreditCard, description: "Prices in rupees" },
      { href: "/security", label: "Safety model", icon: ShieldCheck, description: "What the agent can and cannot do" },
    ],
  },
];
