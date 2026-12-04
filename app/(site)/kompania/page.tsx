import Link from "next/link";
import { joinCompany, setupCompany } from "@/app/(site)/kompania/actions";
import { PortalHeading, PortalNotice, StatusPill } from "@/components/company/ui";
import { ROADMAP_ICONS } from "@/components/roadmap/icons";
import { LISTING_STATUS, listingStatus, loadCompany, type ListingRow } from "@/lib/company";
import { regions } from "@/lib/data";
import { formatDate, formatNumber } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { PRODUCTS, shortName, STATUS } from "@/lib/roadmap";

export const metadata = { title: "Përmbledhje" };

type Quote = { id: string; material_title: string; quantity: number; unit: string; fulfillment: string; created_at: string; seller_id: string };
const field = "h-11 w-full rounded-xl border border-line bg-bg px-3.5 text-ink focus:border-lime focus:outline-none";

export default async function CompanyOverview({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [c, lang, { status }] = await Promise.all([loadCompany(), getLang(), searchParams]);
  const t = (sq: string, en: string) => tr(lang, sq, en);

  // First visit: set up the company (or join one with an invitation code).
  if (!c.company) {
    return (
      <>
        <PortalHeading title={t("Mirë se vini në ECONERA.", "Welcome to ECONERA.")} lead={t("Krijoni hapësirën e kompanisë për të menaxhuar stokun, ofertat dhe ekipin. Nëse një koleg ju ka ftuar, përdorni kodin e ftesës.", "Create your company workspace to manage stock, quotes and your team. If a colleague invited you, use the invitation code.")} />
        <PortalNotice status={status} lang={lang} />
        {c.loadFailed && <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{t("Të dhënat e kompanisë nuk u ngarkuan. Rifreskoni faqen.", "Company details didn't load. Refresh the page.")}</p>}
        <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
          <form action={setupCompany} className="card grid content-start gap-4 p-6">
            <h2 className="text-xl font-semibold">{t("Krijo hapësirën e kompanisë", "Create the company workspace")}</h2>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Emri i kompanisë", "Company name")}</span>
              <input name="name" required minLength={2} maxLength={100} defaultValue={c.signupName} autoComplete="organization" className={field} /></label>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">NIPT <span className="text-ink-2">({t("i detyrueshëm", "required")})</span></span>
              <input name="nipt" required pattern="[A-Za-z][0-9]{8}[A-Za-z]" maxLength={10} defaultValue={c.signupNipt} autoComplete="off" spellCheck={false} placeholder="L12345678A" className={`${field} font-mono uppercase`} /></label>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Qarku", "Region")}</span>
              <select name="region" defaultValue={c.signupRegion || "Tiranë"} className={field}>{regions.map((r) => <option key={r}>{r}</option>)}</select></label>
            <p className="text-xs text-ink-2">{t("Ju bëheni pronari i kompanisë dhe mund të ftoni kolegët.", "You become the company owner and can invite colleagues.")}</p>
            <button className="btn-primary w-fit px-6">{t("Krijo kompaninë", "Create company")}</button>
          </form>
          <form action={joinCompany} className="card grid content-start gap-4 p-6">
            <h2 className="text-xl font-semibold">{t("Keni një kod ftese?", "Have an invitation code?")}</h2>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Kodi i ftesës", "Invitation code")}</span>
              <input name="code" required maxLength={40} autoComplete="off" spellCheck={false} className={`${field} font-mono text-sm`} /></label>
            <p className="text-xs text-ink-2">{t("Kodi funksionon vetëm me emailin për të cilin u krijua ftesa.", "The code only works with the email it was issued for.")}</p>
            <button className="w-fit rounded-full border border-line px-6 py-2.5 text-sm font-medium hover:border-lime">{t("Bashkohu me ekipin", "Join the team")}</button>
          </form>
        </div>
      </>
    );
  }

  const [listings, received, receivedCount, sent, team] = await Promise.all([
    c.db.from("materials").select("id,title,quantity,unit,unit_price,currency,publication,moderation,updated_at").eq("owner_id", c.user.id).order("updated_at", { ascending: false }).limit(200).returns<ListingRow[]>(),
    c.db.from("quotation_requests").select("id,material_title,quantity,unit,fulfillment,created_at,seller_id").eq("seller_id", c.user.id).order("created_at", { ascending: false }).limit(5).returns<Quote[]>(),
    c.db.from("quotation_requests").select("id", { count: "exact", head: true }).eq("seller_id", c.user.id),
    c.db.from("quotation_requests").select("id", { count: "exact", head: true }).eq("buyer_id", c.user.id),
    c.db.rpc("company_team", { target_organization: c.company.id }),
  ]);
  const rows = listings.data ?? [];
  const count = (s: ReturnType<typeof listingStatus>) => rows.filter((r) => listingStatus(r) === s).length;
  const verified = c.verification?.status === "approved";
  const teamSize = Array.isArray(team.data) ? team.data.length : null;
  const attention = rows.filter((r) => ["rejected", "review"].includes(listingStatus(r))).slice(0, 4);

  const metrics: [string, number | null, string][] = [
    [t("Listime të publikuara", "Published listings"), listings.error ? null : count("published"), "/biznes-os/listimet?statusi=published"],
    [t("Në shqyrtim", "In review"), listings.error ? null : count("review"), "/biznes-os/listimet?statusi=review"],
    [t("Drafte", "Drafts"), listings.error ? null : count("draft"), "/biznes-os/listimet?statusi=draft"],
    [t("Kërkesa të marra", "Requests received"), receivedCount.error ? null : (receivedCount.count ?? 0), "/biznes-os/ofertat"],
  ];
  const steps: { done: boolean; title: string; text: string; href: string; cta: string }[] = [
    { done: true, title: t("Hapësira e kompanisë", "Company workspace"), text: t("Kompania u krijua.", "Your company is set up."), href: "/biznes-os/cilesimet", cta: t("Shiko", "View") },
    { done: verified, title: t("Verifikoni kompaninë", "Verify the company"), text: t("NIPT/NUI dhe ekstrakti kontrollohen nga një person. Pa verifikim listimet nuk dërgohen për publikim.", "Registration number and extract are checked by a person. Listings can't be submitted until then."), href: "/verifikimi?lloji=business", cta: c.verification ? t("Vazhdo verifikimin", "Continue verification") : t("Nis verifikimin", "Start verification") },
    { done: rows.length > 0, title: t("Shtoni stokun", "Add your stock"), text: t("Një listim me foto, ose shumë njëherësh me CSV/Excel.", "One listing with photos, or many at once with CSV/Excel."), href: "/shit", cta: t("Listim i ri", "New listing") },
    { done: (teamSize ?? 0) > 1, title: t("Ftoni ekipin", "Invite your team"), text: t("Kolegët hyjnë me emailin e tyre dhe punojnë në të njëjtën kompani.", "Colleagues log in with their own email and work in the same company."), href: "/biznes-os/ekipi", cta: t("Fto kolegë", "Invite colleagues") },
  ];
  const nextUp = PRODUCTS.filter((p) => ["smart-inventory", "tender", "estimator"].includes(p.id));

  return (
    <>
      <PortalHeading title={t(`Mirë se erdhët, ${c.company.name}.`, `Welcome, ${c.company.name}.`)} lead={t("Përmbledhja e stokut, kërkesave dhe hapave që mbeten.", "Your stock, requests and the steps that remain.")}
        action={<div className="flex flex-wrap gap-2"><Link href="/shit" className="btn-primary">{t("Listim i ri", "New listing")}</Link><Link href="/shit?import=1" className="inline-flex h-12 items-center rounded-full border border-line px-5 text-sm font-medium hover:border-lime">{t("Importo me CSV", "Import CSV")}</Link></div>} />
      <PortalNotice status={status} lang={lang} />

      {!verified && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime/40 bg-lime/[0.07] px-5 py-4">
          <p className="max-w-2xl text-sm">{c.verification?.status === "info_required"
            ? t("Shqyrtuesi kërkon të dhëna shtesë për verifikimin e kompanisë.", "The reviewer needs more information to verify the company.")
            : t("Kompania nuk është verifikuar ende. Mund të përgatitni listime si draft, por dërgimi për publikim hapet pas verifikimit.", "The company isn't verified yet. You can prepare draft listings; submitting them for publication opens after verification.")}
            {c.verification?.decision_reason && <span className="mt-1 block text-ink-2">{c.verification.decision_reason}</span>}</p>
          <Link href="/verifikimi?lloji=business" className="text-sm font-semibold text-lime underline-offset-4 hover:underline">{t("Hap verifikimin", "Open verification")}</Link>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(([label, value, href]) => (
          <Link key={label} href={href} className="rounded-2xl border border-line bg-card p-5 transition hover:border-lime/50">
            <dt className="text-sm text-ink-2">{label}</dt>
            <dd className="display mt-2 text-3xl">{value === null ? <span className="text-base text-ink-2">{t("Nuk u ngarkua", "Not loaded")}</span> : value}</dd>
          </Link>
        ))}
      </dl>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="hapat" className="card p-6">
          <h2 id="hapat" className="text-xl font-semibold">{t("Hapat e nisjes", "Getting started")}</h2>
          <ol className="mt-4 grid gap-1">
            {steps.map((s, i) => (
              <li key={s.title} className="flex items-start gap-4 rounded-xl px-2 py-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${s.done ? "bg-lime text-bg" : "border border-line text-ink-2"}`}>{s.done ? "✓" : i + 1}</span>
                <span className="min-w-0 flex-1"><span className={`block font-medium ${s.done ? "text-ink-2 line-through decoration-ink-2/40" : ""}`}>{s.title}</span>{!s.done && <span className="mt-0.5 block text-sm text-ink-2">{s.text}</span>}</span>
                {!s.done && <Link href={s.href} className="shrink-0 text-sm font-medium text-lime underline-offset-4 hover:underline">{s.cta}</Link>}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="kerkesat" className="card p-6">
          <div className="flex items-baseline justify-between gap-3"><h2 id="kerkesat" className="text-xl font-semibold">{t("Kërkesat e fundit", "Latest requests")}</h2><Link href="/biznes-os/ofertat" className="text-sm text-ink-2 hover:text-ink">{t("Të gjitha", "All")}</Link></div>
          {received.error ? <p className="mt-4 text-sm text-ink-2">{t("Kërkesat nuk u ngarkuan.", "Requests didn't load.")}</p>
            : (received.data ?? []).length === 0 ? <p className="mt-4 text-sm text-ink-2">{t("Kur një blerës kërkon ofertë për stokun tuaj, ajo shfaqet këtu.", "When a buyer asks for a quote on your stock, it appears here.")}</p>
            : <ul className="mt-3 divide-y divide-line">{received.data!.map((q) => (
              <li key={q.id} className="flex items-baseline justify-between gap-3 py-3 text-sm">
                <span className="min-w-0"><span className="block truncate font-medium">{q.material_title}</span><span className="text-ink-2">{formatNumber(q.quantity, 3)} {q.unit} · {q.fulfillment === "delivery" ? t("dorëzim", "delivery") : t("marrje në vend", "pickup")}</span></span>
                <span className="shrink-0 text-xs text-ink-2">{formatDate(new Date(q.created_at))}</span>
              </li>))}</ul>}
          <p className="mt-4 border-t border-line pt-4 text-sm text-ink-2">{t(`Kërkesa që keni dërguar si blerës: ${sent.count ?? 0}`, `Requests you sent as a buyer: ${sent.count ?? 0}`)}</p>
        </section>
      </div>

      {attention.length > 0 && (
        <section aria-labelledby="vemendje" className="card p-6">
          <h2 id="vemendje" className="text-xl font-semibold">{t("Listime që presin", "Listings in progress")}</h2>
          <ul className="mt-3 divide-y divide-line">{attention.map((r) => {
            const s = LISTING_STATUS[listingStatus(r)];
            return <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><Link href={`/inventari/${r.id}`} className="min-w-0 truncate font-medium hover:text-lime">{r.title}</Link><StatusPill tone={s.tone}>{s[lang]}</StatusPill></li>;
          })}</ul>
        </section>
      )}

      <section aria-labelledby="mjetet" className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="card p-6">
          <h2 id="mjetet" className="text-xl font-semibold">{t("Mjetet", "Tools")}</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {[["/ai/shporta", "Smart Basket", t("Lista e materialeve për një projekt", "A material list for a project")], ["/ai/smartcut", "SmartCut", t("Plane prerjeje me stokun e tepërt", "Cutting plans with surplus stock")], ["/treg", t("Tregu", "Marketplace"), t("Blini materiale nga kompani të tjera", "Buy materials from other companies")]].map(([href, name, text]) => (
              <li key={href}><Link href={href} className="flex items-baseline justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-bg-2"><span className="font-medium">{name}</span><span className="text-right text-ink-2">{text}</span></Link></li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-xl font-semibold">{t("Në plan për kompanitë", "On the roadmap for companies")}</h2><Link href="/roadmap" className="text-sm text-ink-2 hover:text-ink">{t("Plani i produkteve", "Product roadmap")}</Link></div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">{nextUp.map((p) => {
            const Icon = ROADMAP_ICONS[p.id];
            return <li key={p.id} className="rounded-xl border border-line p-4"><span className="text-lime"><Icon className="size-5" /></span><p className="mt-2 text-sm font-semibold">{shortName(p.name)}</p><p className="mt-1 text-xs text-ink-2">{STATUS[p.status].label[lang]}</p></li>;
          })}</ul>
        </div>
      </section>
    </>
  );
}
