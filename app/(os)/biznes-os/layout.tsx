import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { toggleDemo } from "@/app/(os)/biznes-os/actions";
import { OsCssGuard } from "@/components/os/css-guard";
import { MenuButton, OsSidebar } from "@/components/os/sidebar";
import { OsUserMenu } from "@/components/os/user-menu";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { DEMO } from "@/lib/os/demo";
import { osContext } from "@/lib/os/session";
import { PLAN_NAME_EN, SUPPLIER_PLANS } from "@/lib/pricing";
import "../../(site)/site.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Business OS", template: "%s | ECONERA Business OS" }, robots: { index: false, follow: false } };

/** ECONERA Business OS: its own application shell, separate from the public website (no public header or footer). */
export default async function OsLayout({ children }: { children: React.ReactNode }) {
  const [c, lang] = await Promise.all([osContext(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const plan = lang === "en" ? (PLAN_NAME_EN as Record<string, string>)[c.plan] ?? c.plan : SUPPLIER_PLANS.find((p) => p.id === c.plan)?.name ?? c.plan;
  const company = c.demo ? DEMO.company : c.company?.name ?? t("Kompania juaj", "Your company");
  const email = c.user.email ?? "";
  const initials = (c.company?.name ?? email).replace(/[^A-Za-zÇçËë ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "E";
  const { count: unread } = await c.db.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);

  return (
    <div className="flex min-h-dvh bg-[#f3f6f4] text-[#0c2f2b]">
      <OsCssGuard />
      <OsSidebar company={company} plan={plan} verified={c.demo || c.verification?.status === "approved"} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-[#e4ece9] bg-white/95 px-3 backdrop-blur sm:px-5">
          <MenuButton />
          <Link href="/biznes-os" className="flex items-center gap-2.5">
            <Image src="/brand/logo-light.svg" alt="ECONERA" width={481} height={66} className="h-[18px] w-auto" priority />
            <span className="hidden text-[11px] font-semibold tracking-[0.18em] text-[#6a7d77] sm:inline">BUSINESS OS</span>
          </Link>
          <form action="/biznes-os/listimet" className="ml-auto hidden max-w-sm flex-1 md:block" role="search">
            <label className="flex h-9 items-center gap-2 rounded-lg border border-[#e4ece9] bg-[#f6f9f7] px-3 text-sm text-[#6a7d77] focus-within:border-[#0f4a43]">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
              <span className="sr-only">{t("Kërko në listimet e kompanisë", "Search company listings")}</span>
              <input name="q" placeholder={t("Kërko listime…", "Search listings…")} className="w-full bg-transparent text-[#0c2f2b] outline-none placeholder:text-[#8a9b95]" />
            </label>
          </form>
          <div className="ml-auto flex items-center gap-1.5 md:ml-3">
            <form action={toggleDemo}>
              <input type="hidden" name="back" value="/biznes-os" />
              <button className={`h-8 rounded-full border px-3 text-xs font-semibold ${c.demo ? "border-[#C8F36D] bg-[#C8F36D] text-[#062321]" : "border-[#e4ece9] text-[#6a7d77] hover:text-[#0c2f2b]"}`} title={t("Shfaq ose fshih të dhënat demonstruese", "Show or hide demonstration data")}>
                {c.demo ? t("Demo: ON", "Demo: ON") : t("Demo", "Demo")}
              </button>
            </form>
            <Link href="/biznes-os/njoftimet" className="relative grid size-9 place-items-center rounded-lg text-[#0c2f2b] hover:bg-black/5" aria-label={t(`Njoftimet${unread ? `, ${unread} të palexuara` : ""}`, `Notifications${unread ? `, ${unread} unread` : ""}`)}>
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2 2 0 0 0 4 0" /></svg>
              {!!unread && <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-[#0f4a43] px-1 text-[10px] font-semibold text-white">{unread > 9 ? "9+" : unread}</span>}
            </Link>
            <OsUserMenu email={email} initials={initials} />
          </div>
        </header>
        {c.demo && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C8F36D]/60 bg-[#f4fbe3] px-5 py-2 text-xs text-[#2f4a0c]">
            <span><strong>{t("Të dhëna demo.", "Demo data.")}</strong> {t("Shifrat, klientët dhe produktet në këtë pamje janë ilustrative, jo të dhëna reale të kompanisë.", "Figures, customers and products in this view are illustrative, not real company data.")}</span>
            <form action={toggleDemo}><input type="hidden" name="back" value="/biznes-os" /><button className="font-semibold underline underline-offset-2">{t("Kthehu te të dhënat reale", "Back to real data")}</button></form>
          </div>
        )}
        <main id="permbajtja" className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e4ece9] px-5 py-3 text-xs text-[#6a7d77]">
          <span>© {new Date().getFullYear()} ECONERA · Business OS</span>
          <span className="flex gap-4"><Link href="/kushtet" className="hover:text-[#0c2f2b]">{t("Kushtet", "Terms")}</Link><Link href="/privatesia" className="hover:text-[#0c2f2b]">{t("Privatësia", "Privacy")}</Link><Link href="/kontakt" className="hover:text-[#0c2f2b]">{t("Ndihmë", "Support")}</Link></span>
        </footer>
      </div>
    </div>
  );
}
