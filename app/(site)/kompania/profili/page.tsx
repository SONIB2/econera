import Link from "next/link";
import { redirect } from "next/navigation";
import { updateCompany } from "@/app/(site)/kompania/actions";
import { PortalHeading, PortalNotice, StatusPill } from "@/components/company/ui";
import { loadCompany, VERIFICATION_STATUS } from "@/lib/company";
import { regions } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { PLAN_NAME_EN, SUPPLIER_PLANS } from "@/lib/pricing";

export const metadata = { title: "Kompania dhe plani" };
const field = "h-11 w-full rounded-xl border border-line bg-bg px-3.5 text-ink focus:border-lime focus:outline-none disabled:opacity-60";

export default async function CompanyProfile({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [c, lang, { status }] = await Promise.all([loadCompany(), getLang(), searchParams]);
  if (!c.company) redirect("/biznes-os");
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const v = c.verification;
  const vs = VERIFICATION_STATUS[v?.status ?? "none"] ?? VERIFICATION_STATUS.none;
  const plan = SUPPLIER_PLANS.find((p) => p.id === c.plan) ?? SUPPLIER_PLANS[0];
  const planName = lang === "en" ? (PLAN_NAME_EN as Record<string, string>)[plan.id] ?? plan.name : plan.name;

  return (
    <>
      <PortalHeading title={t("Kompania dhe plani", "Company & plan")} lead={t("Të dhënat bazë, verifikimi i biznesit dhe plani i abonimit.", "Basic details, business verification and your subscription plan.")} />
      <PortalNotice status={status} lang={lang} />
      <div className="grid gap-6 xl:grid-cols-2">
        <form action={updateCompany} className="card grid content-start gap-4 p-6">
          <h2 className="text-xl font-semibold">{t("Të dhënat e kompanisë", "Company details")}</h2>
          <input type="hidden" name="organization" value={c.company.id} />
          <fieldset disabled={!c.isOwner} className="grid gap-4">
            <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Emri", "Name")}</span><input name="name" required minLength={2} maxLength={100} defaultValue={c.company.name} className={field} /></label>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Qarku", "Region")}</span>
              <select name="region" defaultValue={c.company.region ?? ""} className={field}><option value="">{t("Pa përzgjedhje", "Not set")}</option>{regions.map((r) => <option key={r}>{r}</option>)}</select></label>
          </fieldset>
          {c.isOwner ? <button className="btn-primary w-fit px-6">{t("Ruaj", "Save")}</button> : <p className="text-sm text-ink-2">{t("Vetëm pronari i ndryshon këto të dhëna.", "Only the owner can change these details.")}</p>}
        </form>

        <section aria-labelledby="verifikimi" className="card grid content-start gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="verifikimi" className="text-xl font-semibold">{t("Verifikimi i biznesit", "Business verification")}</h2><StatusPill tone={vs.tone}>{vs[lang]}</StatusPill></div>
          {v ? (
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink-2">{t("Emri ligjor", "Legal name")}</dt><dd className="text-right">{v.legal_name}</dd></div>
              {v.registration_number && <div className="flex justify-between gap-4"><dt className="text-ink-2">NIPT / NUI</dt><dd className="font-mono">{v.registration_number}</dd></div>}
              {v.decision_reason && <div className="grid gap-1"><dt className="text-ink-2">{t("Shënimi i shqyrtuesit", "Reviewer note")}</dt><dd>{v.decision_reason}</dd></div>}
            </dl>
          ) : <p className="text-sm text-ink-2">{t("Plotësoni NIPT/NUI, përfaqësuesin dhe ngarkoni ekstraktin e QKB-së. Një person i ECONERA-s i kontrollon para se listimet të publikohen.", "Fill in the registration number and representative and upload the business extract. An ECONERA staff member checks them before your listings can go live.")}</p>}
          <Link href="/verifikimi?lloji=business" className="w-fit text-sm font-semibold text-lime underline-offset-4 hover:underline">{v?.status === "approved" ? t("Shiko verifikimin", "View verification") : t("Hap verifikimin", "Open verification")}</Link>
          <p className="text-xs text-ink-2">{t("Verifikimi lidhet me llogarinë që e dërgon. Zakonisht e bën pronari i kompanisë.", "Verification belongs to the account that submits it, usually the company owner.")}</p>
        </section>

        <section aria-labelledby="plani" className="card grid content-start gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="plani" className="text-xl font-semibold">{t("Plani", "Plan")}</h2><StatusPill tone="ok">{planName}</StatusPill></div>
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ink-2">{t("Çmimi mujor", "Monthly price")}</dt><dd>{plan.monthly ? `${formatNumber(plan.monthly, 0)} ${t("lekë", "ALL")}` : t("Falas", "Free")}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-2">{t("Komisioni", "Commission")}</dt><dd>{plan.commission}</dd></div>
          </dl>
          <p className="text-sm text-ink-2">{t("Pagesat online nuk janë aktive ende. Për të ndryshuar planin, shikoni planet ose na shkruani.", "Online payments aren't active yet. To change plan, see the plans or write to us.")}</p>
          <div className="flex flex-wrap gap-4 text-sm"><Link href="/cmimet" className="font-semibold text-lime underline-offset-4 hover:underline">{t("Shiko planet", "See plans")}</Link><Link href="/kontakt" className="text-ink-2 underline-offset-4 hover:text-ink hover:underline">{t("Na kontaktoni", "Contact us")}</Link></div>
        </section>

        <section aria-labelledby="te-dhenat" className="card grid content-start gap-3 p-6">
          <h2 id="te-dhenat" className="text-xl font-semibold">{t("Llogaria dhe të dhënat", "Account and data")}</h2>
          <p className="text-sm text-ink-2">{t("Shkarkoni një kopje të të dhënave të llogarisë suaj (JSON). Për fshirjen e llogarisë, na shkruani.", "Download a copy of your account data (JSON). To delete the account, write to us.")}</p>
          <div className="flex flex-wrap gap-4 text-sm"><a href="/api/account/export" className="font-semibold text-lime underline-offset-4 hover:underline">{t("Shkarko të dhënat", "Download my data")}</a><Link href="/llogaria/fjalekalimi/i-ri" className="text-ink-2 underline-offset-4 hover:text-ink hover:underline">{t("Ndrysho fjalëkalimin", "Change password")}</Link></div>
        </section>
      </div>
    </>
  );
}
