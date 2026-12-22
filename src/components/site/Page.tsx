// The frame for the pages in the menu: the landing page's type, colours and thread.

import { cn } from "@/lib/utils";
import { schibsted, schibstedRupee } from "@/components/home/font";
import s from "@/components/home/home.module.css";
import { SiteShell } from "./SiteChrome";

export function Page({ children }: { children: React.ReactNode }) {
  return <SiteShell className={cn(s.page, schibsted.variable, schibstedRupee.variable)}>{children}</SiteShell>;
}
