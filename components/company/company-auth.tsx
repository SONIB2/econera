import Link from "next/link";
import { signIn, signUpCompany } from "@/app/(legacy)/account-actions";
import { messages } from "@/components/ui";
import { regions } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { PLAN_NAME_EN, SUPPLIER_PLANS } from "@/lib/pricing";
import { supabaseSettings } from "@/lib/supabase";

const NOTICE_EN: Record<string, string> = {
  unavailable: "The service is not configured yet.",
  invalid: "Check the form and try again.",
  credentials: "We could not sign you in. Check your email, password and account confirmation.",
  email: "If the address can be used, you will receive an email to confirm the company account.",
  failed: "The request failed. Please try again later.",
  nipt: "Check the NIPT: one letter, eight digits, one letter (e.g. L12345678A).",
};

const field = "h-12 w-full rounded-xl border border-line bg-bg px-4 text-ink placeholder:text-ink-2/60 focus:border-lime focus:outline-none";

/** Login and sign-up for company accounts. The company workspace (/kompania) is where they land. */
export async function CompanyAuth({ mode, status, plan }: { mode: "login" | "register"; status?: string; plan?: string }) {
  const lang = await getLang();
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const configured = Boolean(supabaseSettings());
  const shown = !configured ? "unavailable" : status;
  const notice = shown && Object.hasOwn(messages, shown) ? (lang === "en" && NOTICE_EN[shown]) || messages[shown] : null;
  const register = mode === "register";
  const selectedPlan = SUPPLIER_PLANS.some((p) => p.id === plan) ? plan : "falas";

  const portal: [string, string][] = [
    [t("Listimet e kompanisë", "Company listings"), t("Stoku, statusi i shqyrtimit dhe importi me CSV në një vend.", "Stock, review status and CSV import in one place.")],
    [t("Kërkesat për ofertë", "Quote requests"), t("Kërkesat që merrni nga blerësit dhe ato që dërgoni vetë.", "Requests you receive from buyers and the ones you send.")],
    [t("Ekipi", "Team"), t("Ftoni kolegët me email; pronari menaxhon anëtarët.", "Invite colleagues by email; the owner manages members.")],
    [t("Verifikimi i biznesit", "Business verification"), t("NIPT/NUI i kontrolluar nga një person para publikimit.", "Registration number checked by a person before you publish.")],
  ];

  return (
    <section className="container-x grid gap-8 py-10 md:py-16 lg:grid-cols-[1fr_1.05fr] lg:items-start">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#04211d] p-7 text-white md:p-10 lg:sticky lg:top-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_18rem_at_100%_0%,rgba(200,241,105,0.14),transparent_70%)]" />
        <div className="relative">
          <p className="text-xs font-medium tracking-[0.3em] text-white/65">{t("PORTALI I KOMPANIVE", "COMPANY PORTAL")}</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]">
            {register ? t("Hapni llogarinë e kompanisë.", "Open your company account.") : t("Hyrja për kompanitë.", "Company log in.")}
          </h1>
          <p className="mt-4 max-w-md text-white/75">
            {register
              ? t("Një llogari për stokun, ofertat dhe ekipin tuaj. Nisni falas; planin e ndryshoni kur të rriteni.", "One account for your stock, quotes and team. Start free; change plan as you grow.")
              : t("Pas hyrjes hapet paneli i kompanisë: listimet, kërkesat për ofertë, ekipi dhe verifikimi.", "After logging in you land in the company dashboard: listings, quote requests, team and verification.")}
          </p>
          <ul className="mt-8 grid gap-4 border-t border-white/10 pt-6">
            {portal.map(([title, text]) => (
              <li key={title} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[#c8f169]" />
                <span><span className="block text-sm font-semibold">{title}</span><span className="block text-sm text-white/60">{text}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <form action={register ? signUpCompany : signIn} className="card grid gap-5 p-6 md:p-8">
        {!register && <input type="hidden" name="lloji" value="kompani" />}
        <div>
          <h2 className="text-2xl font-semibold">{register ? t("Të dhënat e kompanisë", "Company details") : t("Hyr në llogarinë e kompanisë", "Log in to your company account")}</h2>
          {!register && <p className="mt-1 text-sm text-ink-2">{t("Përdorni emailin me të cilin u regjistrua kompania ose me të cilin u ftuat në ekip.", "Use the email the company registered with, or the one you were invited to the team with.")}</p>}
        </div>

        {register && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm sm:col-span-2"><span className="font-medium">{t("Emri i kompanisë", "Company name")}</span>
              <input name="company" required minLength={2} maxLength={100} autoComplete="organization" className={field} placeholder={t("P.sh. Depo Materialesh shpk", "E.g. Building Supplies Ltd")} /></label>
            <label className="grid gap-2 text-sm sm:col-span-2"><span className="font-medium">NIPT <span className="text-ink-2">({t("i detyrueshëm", "required")})</span></span>
              <input name="nipt" required pattern="[A-Za-z][0-9]{8}[A-Za-z]" maxLength={10} autoComplete="off" spellCheck={false} className={`${field} font-mono uppercase`} placeholder="L12345678A"
                title={t("Një shkronjë, tetë shifra, një shkronjë (p.sh. L12345678A)", "One letter, eight digits, one letter (e.g. L12345678A)")} />
              <span className="text-xs text-ink-2">{t("Numri i regjistrimit në QKB. Kontrollohet nga një person para se kompania të publikojë listime.", "The business registration number. A person checks it before the company can publish listings.")}</span></label>
            <label className="grid gap-2 text-sm"><span className="font-medium">{t("Qarku", "Region")}</span>
              <select name="region" defaultValue="Tiranë" className={field}>{regions.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label className="grid gap-2 text-sm"><span className="font-medium">{t("Plani", "Plan")} <span className="text-ink-2">({t("ndryshohet kurdo", "change anytime")})</span></span>
              <select name="plan" defaultValue={selectedPlan} className={field}>
                {SUPPLIER_PLANS.map((p) => <option key={p.id} value={p.id}>{lang === "en" ? PLAN_NAME_EN[p.id] : p.name}: {p.monthly ? `${formatNumber(p.monthly, 0)} ${t("lekë/muaj", "ALL/month")}` : t("0 lekë", "0 ALL")}</option>)}
              </select></label>
          </div>
        )}

        <label className="grid gap-2 text-sm"><span className="font-medium">{t("Email i punës", "Work email")}</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} className={field} placeholder={t("emri@kompania.al", "name@company.com")} /></label>
        <label className="grid gap-2 text-sm"><span className="font-medium">{t("Fjalëkalimi", "Password")}</span>
          <input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={12} maxLength={72} className={field} />
          {register && <span className="text-xs text-ink-2">{t("Të paktën 12 karaktere.", "At least 12 characters.")}</span>}</label>

        {notice && <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{notice}</p>}
        <button className="btn-primary w-full" disabled={!configured}>{register ? t("Krijo llogarinë e kompanisë", "Create company account") : t("Hyr në panelin e kompanisë", "Log in to the company dashboard")}</button>
        {register && <p className="text-xs text-ink-2">{t("Pagesat online nuk janë aktive ende. Duke u regjistruar pranoni ", "Online payments are not active yet. By signing up you accept the ")}<Link href="/kushtet" className="underline underline-offset-4">{t("kushtet", "terms")}</Link>{t(" dhe ", " and the ")}<Link href="/privatesia" className="underline underline-offset-4">{t("privatësinë", "privacy policy")}</Link>.</p>}
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-4 text-sm text-ink-2">
          {register
            ? <Link href="/hyr?lloji=kompani" className="hover:text-ink">{t("Kompania ka llogari? Hyr", "Company already registered? Log in")}</Link>
            : <><Link href="/regjistrohu?lloji=kompani" className="hover:text-ink">{t("Regjistro kompaninë", "Register a company")}</Link><Link href="/fjalekalimi" className="hover:text-ink">{t("Harrove fjalëkalimin?", "Forgot password?")}</Link></>}
          <Link href={register ? "/regjistrohu" : "/hyr"} className="hover:text-ink">{t("Jeni individ? Llogari personale", "Individual? Personal account")}</Link>
        </div>
      </form>
    </section>
  );
}
