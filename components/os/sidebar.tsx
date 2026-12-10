"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useLang } from "@/components/lang-provider";
import { ICONS, OS_GROUPS } from "@/lib/os/modules";

function Icon({ d, className = "size-[18px]" }: { d: string; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}><path d={d} /></svg>;
}

function readCollapsed() { try { return localStorage.getItem("os-collapsed") === "1"; } catch { return false; } }
function subscribeCollapsed(cb: () => void) { window.addEventListener("os-collapsed", cb); return () => window.removeEventListener("os-collapsed", cb); }

/** Dark grouped sidebar. Desktop: collapsible to icons. Phone: a drawer opened from the top bar. */
export function OsSidebar({ company, plan, verified }: { company: string; plan: string; verified: boolean }) {
  const { lang, t } = useLang();
  const path = usePathname();
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  // The drawer stays open only on the page where it was opened, so navigating closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const setOpen = (v: boolean) => setOpenAt(v ? path : null);
  useEffect(() => {
    const toggle = () => setOpenAt((v) => (v === path ? null : path));
    window.addEventListener("os-menu", toggle);
    return () => window.removeEventListener("os-menu", toggle);
  }, [path]);
  const flip = () => { try { localStorage.setItem("os-collapsed", collapsed ? "0" : "1"); } catch {} window.dispatchEvent(new Event("os-collapsed")); };

  const nav = (
    <nav aria-label={t("Modulet", "Modules")} className="grid gap-5 pb-6">
      {OS_GROUPS.map((g) => (
        <div key={g.en}>
          {!collapsed && <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.14em] text-white/55">{(lang === "en" ? g.en : g.sq).toUpperCase()}</p>}
          <ul className="grid gap-0.5">
            {g.modules.map((mod) => {
              const active = mod.href === "/biznes-os" ? path === mod.href : path.startsWith(mod.href);
              const label = lang === "en" ? mod.en : mod.sq;
              const tag = mod.status === "planned" ? t("Në plan", "Planned") : mod.status === "demo" ? "Demo" : null;
              // Colours sit on the inner span, not the link, so no other stylesheet's link colour can hide the text.
              const cls = `group flex items-center rounded-lg px-3 py-2 text-[13px] transition ${active ? "bg-white/[0.09] font-semibold" : mod.status === "planned" ? "hover:bg-white/[0.04]" : "hover:bg-white/[0.06]"} ${collapsed ? "justify-center px-0" : ""}`;
              const tone = active ? "text-white" : mod.status === "planned" ? "text-white/55 group-hover:text-white/75" : "text-white/80 group-hover:text-white";
              return (
                <li key={mod.id}>
                  <Link href={mod.href} aria-current={active ? "page" : undefined} title={collapsed ? `${label}${tag ? ` · ${tag}` : ""}` : undefined} className={cls}>
                    <span className={`flex min-w-0 flex-1 items-center gap-3 ${collapsed ? "justify-center" : ""} ${tone}`}>
                      <span className={active ? "text-[#C8F36D]" : ""}><Icon d={ICONS[mod.icon as keyof typeof ICONS]} /></span>
                      {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
                      {!collapsed && tag && <span className={`rounded-full px-1.5 py-px text-[9px] font-semibold tracking-wide ${mod.status === "demo" ? "bg-[#C8F36D]/15 text-[#C8F36D]" : "bg-white/[0.08] text-white/60"}`}>{tag}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const card = !collapsed && (
    <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-3">
      <p className="truncate text-[13px] font-semibold text-white" title={company}>{company}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/55"><span className={`size-1.5 rounded-full ${verified ? "bg-[#C8F36D]" : "bg-white/35"}`} />{plan} · {verified ? t("E verifikuar", "Verified") : t("Pa verifikim", "Not verified")}</p>
    </div>
  );

  return (
    <>
      <div className="hidden shrink-0 bg-[#062321] lg:block">
      <aside className={`sticky top-0 flex h-dvh flex-col overflow-y-auto bg-[#062321] px-3 pt-4 [scrollbar-width:thin] ${collapsed ? "w-[68px]" : "w-[248px]"}`}>
        {card}
        {nav}
        <button type="button" onClick={flip} className="mt-auto mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/55 hover:bg-white/[0.06] hover:text-white" aria-label={collapsed ? t("Hap menunë", "Expand menu") : t("Mbyll menunë", "Collapse menu")}>
          <Icon d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} className="size-4" />{!collapsed && t("Palos menunë", "Collapse")}
        </button>
      </aside>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("Menuja", "Menu")}>
          <button type="button" className="absolute inset-0 bg-black/40" aria-label={t("Mbyll", "Close")} onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[82%] max-w-[300px] overflow-y-auto bg-[#062321] px-3 pt-4">{card}{nav}</aside>
        </div>
      )}
    </>
  );
}

export function MenuButton() {
  const { t } = useLang();
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("os-menu"))} className="grid size-9 place-items-center rounded-lg text-[#0c2f2b] hover:bg-black/5 lg:hidden" aria-label={t("Menuja", "Menu")}>
      <Icon d="M4 7h16M4 12h16M4 17h16" className="size-5" />
    </button>
  );
}
