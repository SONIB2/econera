import type { Metadata } from "next";
import { signOut } from "@/app/(legacy)/account-actions";
import { PortalNav } from "@/components/company/portal-nav";
import { StatusPill } from "@/components/company/ui";
import { loadCompany, VERIFICATION_STATUS } from "@/lib/company";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { PLAN_NAME_EN, SUPPLIER_PLANS } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Paneli i kompanisë", template: "%s | Kompania" }, robots: { index: false, follow: false } };

export default async function CompanyLayout({ children }: { children: React.ReactNode }) {
  const [{ company, verification, plan, user }, lang] = await Promise.all([loadCompany(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const v = VERIFICATION_STATUS[verification?.status ?? "none"] ?? VERIFICATION_STATUS.none;
  const planName = lang === "en" ? (PLAN_NAME_EN as Record<string, string>)[plan] ?? plan : SUPPLIER_PLANS.find((p) => p.id === plan)?.name ?? plan;

  return (
    <div className="container-x grid gap-6 pt-6 pb-20 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 lg:pt-10">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-xs text-ink-2">{t("Kompania", "Company")}</p>
          <p className="mt-0.5 truncate text-lg font-semibold" title={company?.name}>{company?.name ?? t("Pa kompani ende", "No company yet")}</p>
          <div className="mt-3 flex flex-wrap gap-2"><StatusPill tone={v.tone}>{v[lang]}</StatusPill><StatusPill tone="muted">{planName}</StatusPill></div>
          <p className="mt-3 truncate text-xs text-ink-2" title={user.email}>{user.email}</p>
        </div>
        <div className="mt-4"><PortalNav /></div>
        <form action={signOut} className="mt-4 hidden lg:block"><button className="w-full rounded-xl border border-line px-3.5 py-2.5 text-left text-sm text-ink-2 hover:border-ink-2 hover:text-ink">{t("Dil nga llogaria", "Log out")}</button></form>
      </aside>
      <div className="grid min-w-0 content-start gap-8">{children}</div>
    </div>
  );
}
