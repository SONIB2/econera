"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/(legacy)/account-actions";
import { useLang } from "@/components/lang-provider";

export function OsUserMenu({ email, initials }: { email: string; initials: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  const item = "block rounded-lg px-3 py-2 text-sm text-[#0c2f2b] hover:bg-[#f2f6f4]";
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="grid size-9 place-items-center rounded-full bg-[#0f4a43] text-xs font-semibold text-white">{initials}</button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-[#e4ece9] bg-white p-1.5 shadow-lg">
          <p className="truncate px-3 py-2 text-xs text-[#6a7d77]">{email}</p>
          <Link role="menuitem" href="/biznes-os/cilesimet" className={item}>{t("Kompania dhe plani", "Company & plan")}</Link>
          <Link role="menuitem" href="/llogaria/fjalekalimi/i-ri" className={item}>{t("Ndrysho fjalëkalimin", "Change password")}</Link>
          <Link role="menuitem" href="/" className={item}>{t("Faqja publike e ECONERA-s", "ECONERA public site")}</Link>
          <form action={signOut}><button role="menuitem" className={`${item} w-full text-left`}>{t("Dil nga llogaria", "Log out")}</button></form>
        </div>
      )}
    </div>
  );
}
