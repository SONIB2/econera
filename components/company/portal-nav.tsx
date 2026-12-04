"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/lang-provider";

const ITEMS = [
  { href: "/kompania", sq: "Përmbledhje", en: "Overview", d: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z" },
  { href: "/kompania/listimet", sq: "Listimet", en: "Listings", d: "M3 7.5 12 3l9 4.5-9 4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5" },
  { href: "/kompania/ofertat", sq: "Kërkesat për ofertë", en: "Quote requests", d: "M4 5h16v11H8l-4 4zM8 9h8M8 12h5" },
  { href: "/kompania/ekipi", sq: "Ekipi", en: "Team", d: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5" },
  { href: "/kompania/profili", sq: "Kompania dhe plani", en: "Company & plan", d: "M4 21V5l8-2v18M12 8h8v13M7.5 8h1M7.5 12h1M7.5 16h1M15.5 12h1M15.5 16h1M2 21h20" },
];

/** Sidebar on desktop, a sideways strip on phones. */
export function PortalNav() {
  const path = usePathname();
  const { lang } = useLang();
  return (
    <nav aria-label={lang === "en" ? "Company dashboard" : "Paneli i kompanisë"} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
      <ul className="flex gap-1.5 lg:flex-col">
        {ITEMS.map((i) => {
          const active = i.href === "/kompania" ? path === i.href : path.startsWith(i.href);
          return (
            <li key={i.href} className="shrink-0">
              <Link href={i.href} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${active ? "bg-lime/[0.12] font-semibold text-ink" : "text-ink-2 hover:bg-bg-2 hover:text-ink"}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={active ? "text-lime" : ""}><path d={i.d} /></svg>
                {i[lang]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
