"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { TooltipProvider } from "@/components/ui/tooltip";

// Lazy load heavy modals - only loaded when triggered
const CommandPalette = lazy(() =>
  import("@/components/layout/CommandPalette").then((mod) => ({ default: mod.CommandPalette }))
);
const ApprovalModal = lazy(() =>
  import("@/components/agent/ApprovalModal").then((mod) => ({ default: mod.ApprovalModal }))
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pathname = usePathname();

  // ⌘K / Ctrl+K opens the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <div className="app-dark flex h-dvh overflow-hidden bg-[#08090a] text-foreground">
          <Sidebar onSearch={() => setPaletteOpen(true)} />
          <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} onSearch={() => setPaletteOpen(true)} />

          <div className="flex min-w-0 flex-1 flex-col md:p-2.5 md:pl-0">
            <header className="flex h-14 shrink-0 items-center gap-1 px-2 md:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="grid h-11 w-11 place-items-center rounded-2xl"
              >
                <Menu size={21} />
              </button>
              <span className="text-[18px] font-bold tracking-[-0.025em]">TrapKiller</span>
            </header>

            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 overflow-y-auto overscroll-contain rounded-t-[28px] bg-background focus:outline-none md:rounded-[28px]"
            >
              {/* Keyed by route: each page settles in. Enter-only, so navigation never waits on an exit. */}
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
                className="mx-auto w-full max-w-[1180px] px-3.5 py-3.5 text-[16px] sm:px-6 sm:py-6"
              >
                {children}
              </motion.div>
            </main>
          </div>
        </div>

        <Suspense fallback={null}>
          <ApprovalModal />
        </Suspense>
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      </TooltipProvider>
    </MotionConfig>
  );
}
