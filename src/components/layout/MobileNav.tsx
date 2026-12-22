"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { NavMenu } from "./Sidebar";

export function MobileNav({ open, onClose, onSearch }: { open: boolean; onClose: () => void; onSearch: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 md:hidden"
            aria-hidden="true"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 330, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={(event) => event.key === "Escape" && onClose()}
            className="fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col rounded-r-[28px] bg-[#0c0d0f] px-3 pb-3 md:hidden"
          >
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Close menu"
              className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-2xl text-zinc-600 hover:bg-[#17191d]"
            >
              <X size={20} />
            </button>
            <NavMenu
              onNavigate={onClose}
              onSearch={() => {
                onClose();
                onSearch();
              }}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
