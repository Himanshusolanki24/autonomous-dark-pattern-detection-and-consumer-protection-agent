import type { LucideIcon } from "lucide-react";
import {
  LayoutGrid,
  Bot,
  ScanSearch,
  ListChecks,
  History,
  ShieldCheck,
  Settings,
  Network,
  GraduationCap,
  Gauge,
  CreditCard,
  Plug,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutGrid, description: "Command center" },
      { href: "/agent", label: "Agent", icon: Bot, description: "Live agent panel" },
      { href: "/scanner", label: "Scan a page", icon: ScanSearch, description: "Analyze a webpage" },
      { href: "/tasks", label: "Cancellations", icon: ListChecks, description: "Manage cancellations" },
      { href: "/connections", label: "Connections", icon: Plug, description: "Extension & subscription accounts" },
      { href: "/activity", label: "Activity", icon: History, description: "Audit log" },
      { href: "/graph", label: "Knowledge graph", icon: Network, description: "What the agents remember" },
      { href: "/learning", label: "Learning", icon: GraduationCap, description: "Teach the agent and see what it learned" },
      { href: "/sites", label: "Site ranking", icon: Gauge, description: "Which sites are hardest to leave" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/pricing", label: "Plans & 24h Pass", icon: CreditCard, description: "Pricing in INR" },
      { href: "/security", label: "Privacy & safety", icon: ShieldCheck, description: "Privacy by design" },
      { href: "/settings", label: "Settings", icon: Settings, description: "Preferences" },
    ],
  },
];
