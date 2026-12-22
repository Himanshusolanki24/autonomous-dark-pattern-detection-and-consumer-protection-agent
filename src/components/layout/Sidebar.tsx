"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Settings, Shield } from "lucide-react";
import { SIDEBAR, type NavItem } from "@/lib/navigation";
import { fetchMe, type AuthUser } from "@/lib/services/authService";
import { useAgentStore } from "@/stores/agent-store";
import { cn } from "@/lib/utils";

function Item({ item, onNavigate, alert }: { item: NavItem; onNavigate?: () => void; alert: boolean }) {
  const pathname = usePathname();
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group relative flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[15.5px] font-medium transition-colors",
          active ? "text-[#1a1400]" : "text-zinc-600 hover:text-foreground"
        )}
      >
        {active && (
          // One pill that glides to whichever page is open.
          <motion.span
            layoutId={onNavigate ? "nav-mobile" : "nav"}
            className="absolute inset-0 rounded-2xl bg-marker"
            transition={{ type: "spring", stiffness: 430, damping: 34 }}
          />
        )}
        <item.icon
          size={19}
          className="relative shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
          aria-hidden="true"
        />
        <span className="relative truncate">{item.label}</span>
        {alert && <span className="relative ml-auto h-2.5 w-2.5 rounded-full bg-[#ff8c42] animate-dot-pulse" aria-label="Needs your yes" />}
      </Link>
    </li>
  );
}

/** The menu itself, shared by the desktop sidebar and the phone drawer. */
export function NavMenu({ onSearch, onNavigate }: { onSearch: () => void; onNavigate?: () => void }) {
  const pathname = usePathname();
  const blocked = useAgentStore((state) => state.status === "blocked");
  const [me, setMe] = useState<AuthUser | null>(null);

  useEffect(() => {
    const load = () => fetchMe().then((res) => setMe(res.user), () => setMe(null));
    void load();
    // Settings announces a new name, so the corner does not show the old one.
    window.addEventListener("tk:profile", load);
    return () => window.removeEventListener("tk:profile", load);
  }, []);

  const name = me?.name || me?.email || "Your account";

  return (
    <>
      <Link href="/" className="flex w-fit items-center gap-2.5 rounded-lg px-3.5 pb-6 pt-5 text-[19px] font-bold tracking-[-0.025em]">
        <Shield size={21} strokeWidth={2.7} className="text-marker" aria-hidden="true" />
        TrapKiller
      </Link>

      <button
        type="button"
        onClick={onSearch}
        className="mb-5 flex h-11 items-center gap-3 rounded-2xl bg-[#17191d] px-3.5 text-[15.5px] text-zinc-500 transition-colors hover:text-foreground"
      >
        <Search size={18} aria-hidden="true" />
        Search
        <kbd className="ml-auto hidden font-sans text-[13px] md:inline">⌘K</kbd>
      </button>

      <nav className="-mx-1 flex-1 overflow-y-auto px-1" aria-label="App">
        {SIDEBAR.map((section, i) => (
          <div key={section.title} className={cn(i > 0 && "mt-7")}>
            {i > 0 && <p className="px-3.5 pb-1.5 text-[14px] text-zinc-500">{section.title}</p>}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <Item key={item.href} item={item} onNavigate={onNavigate} alert={blocked && item.href === "/agent"} />
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <Link
        href="/settings"
        onClick={onNavigate}
        aria-current={pathname === "/settings" ? "page" : undefined}
        className={cn(
          "group mt-3 flex items-center gap-3 rounded-2xl p-2 pr-3.5 transition-colors hover:bg-[#17191d]",
          pathname === "/settings" && "bg-[#17191d]"
        )}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#2a2e36] text-[16px] font-bold" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 text-[15px] leading-tight">
          <span className="block truncate font-semibold">{name}</span>
          <span className="text-[13.5px] text-zinc-500">Settings</span>
        </span>
        <Settings size={18} className="shrink-0 text-zinc-500 transition-transform duration-500 group-hover:rotate-90" aria-hidden="true" />
      </Link>
    </>
  );
}

export function Sidebar({ onSearch }: { onSearch: () => void }) {
  return (
    <aside className="hidden w-[248px] shrink-0 flex-col px-3 pb-3 md:flex">
      <NavMenu onSearch={onSearch} />
    </aside>
  );
}
