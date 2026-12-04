import Link from "next/link";
import CompanySetup from "@/app/(site)/kompania/page";
import { btnGhost, btnPrimary, Kpi, LineChart, OsCard, OsHeading } from "@/components/os/ui";
import { LISTING_STATUS, listingStatus, type ListingRow } from "@/lib/company";
import { formatDate } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { DEMO } from "@/lib/os/demo";
import { osContext } from "@/lib/os/session";
import { NOTIFICATION } from "@/lib/verify/labels";

export const metadata = { title: "Përmbledhje" };
const MONTHS_SQ = ["Jan", "Shk", "Mar", "Pri", "Maj", "Qer", "Kor", "Gus", "Sht", "Tet", "Nën", "Dhj"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function OsOverview({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [c, lang] = await Promise.all([osContext(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const crumb = t("Hapësira e punës / Përmbledhje", "Workspace / Overview");

  if (c.demo) return <DemoOverview lang={lang} crumb={crumb} />;
  if (!c.company) return <div className="grid gap-6"><CompanySetup searchParams={searchParams} /></div>;

  const since = new Date(); since.setUTCMonth(since.getUTCMonth() - 5, 1); since.setUTCHours(0, 0, 0, 0);
  const [listings, quotes, sent, team, notes] = await Promise.all([
    c.db.from("materials").select("id,title,quantity,unit,unit_price,currency,publication,moderation,updated_at").eq("owner_id", c.user.id).order("updated_at", { ascending: false }).limit(500).returns<ListingRow[]>(),
    c.db.from("quotation_requests").select("id,created_at").eq("seller_id", c.user.id).gte("created_at", since.toISOString()).limit(5000),
    c.db.from("quotation_requests").select("id", { count: "exact", head: true }).eq("buyer_id", c.user.id),
    c.db.rpc("company_team", { target_organization: c.company.id }),
    c.db.from("notifications").select("id,kind,payload,created_at,read_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const rows = listings.data ?? [];
  const count = (s: ReturnType<typeof listingStatus>) => rows.filter((r) => listingStatus(r) === s).length;
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(since); d.setUTCMonth(since.getUTCMonth() + i); return d; });
  const perMonth = months.map((d) => (quotes.data ?? []).filter((q) => { const x = new Date(q.created_at); return x.getUTCFullYear() === d.getUTCFullYear() && x.getUTCMonth() === d.getUTCMonth(); }).length);
  const verified = c.verification?.status === "approved";
  const teamSize = Array.isArray(team.data) ? team.data.length : 0;

  // Recommendations computed only from the company's own data, each with its reason.
  const tips: { title: string; text: string; href: string }[] = [];
  if (!verified) tips.push({ title: t("Verifikimi i kompanisë", "Company verification"), text: t("Pa verifikim, listimet nuk mund të dërgohen për publikim.", "Listings can't be submitted for publication until the company is verified."), href: "/biznes-os/verifikimi" });
  if (count("rejected")) tips.push({ title: t("Listime që kërkojnë ndryshime", "Listings needing changes"), text: t(`${count("rejected")} listime u kthyen nga shqyrtuesi.`, `${count("rejected")} listings were returned by the reviewer.`), href: "/biznes-os/listimet?statusi=rejected" });
  if (count("draft")) tips.push({ title: t("Drafte të papublikuara", "Unpublished drafts"), text: t(`${count("draft")} drafte presin të dërgohen për shqyrtim.`, `${count("draft")} drafts are waiting to be submitted.`), href: "/biznes-os/listimet?statusi=draft" });
  if (teamSize <= 1) tips.push({ title: t("Ekipi", "Team"), text: t("Ftoni kolegët që të punojnë në të njëjtën kompani.", "Invite colleagues to work in the same company."), href: "/biznes-os/ekipi" });

  return (
    <div className="grid gap-6">
      <OsHeading crumb={crumb} title={t("Përmbledhja e biznesit", "Business overview")} lead={t(`${c.company.name}: operacionet e kompanisë në një vend.`, `${c.company.name}: your company's operations in one place.`)}
        action={<><Link href="/shit" className={btnPrimary}>+ {t("Listim i ri", "New listing")}</Link><Link href="/shit?import=1" className={btnGhost}>{t("Importo me CSV", "Import CSV")}</Link></>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Kpi label={t("Listime të publikuara", "Published listings")} value={listings.error ? null : count("published")} href="/biznes-os/listimet?statusi=published" />
        <Kpi label={t("Në shqyrtim", "In review")} value={listings.error ? null : count("review")} href="/biznes-os/listimet?statusi=review" />
        <Kpi label={t("Drafte", "Drafts")} value={listings.error ? null : count("draft")} href="/biznes-os/listimet?statusi=draft" />
        <Kpi label={t("Kërkesa të marra (6 muaj)", "Requests received (6 months)")} value={quotes.error ? null : (quotes.data?.length ?? 0)} href="/biznes-os/ofertat" />
        <Kpi label={t("Kërkesa të dërguara", "Requests sent")} value={sent.count ?? 0} href="/biznes-os/ofertat?drejtimi=derguar" />
        <Kpi label={t("Anëtarë të ekipit", "Team members")} value={teamSize} href="/biznes-os/ekipi" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <OsCard title={t("Kërkesat për ofertë sipas muajve", "Quote requests by month")}>
          <LineChart points={perMonth} labels={months.map((d) => (lang === "en" ? MONTHS_EN : MONTHS_SQ)[d.getUTCMonth()])} empty={t("Ende pa kërkesa. Grafiku plotësohet kur blerësit kërkojnë oferta për listimet tuaja.", "No requests yet. The chart fills as buyers request quotes on your listings.")} />
        </OsCard>
        <OsCard title={t("Aktiviteti i fundit", "Recent activity")} action={<Link href="/biznes-os/njoftimet" className="text-xs text-[#6a7d77] hover:text-[#0c2f2b]">{t("Të gjitha", "All")}</Link>}>
          {(notes.data ?? []).length === 0 ? <p className="text-sm text-[#6a7d77]">{t("Njoftimet për listimet, verifikimin dhe kërkesat shfaqen këtu.", "Updates about listings, verification and requests appear here.")}</p> : (
            <ul className="divide-y divide-[#eef3f1]">{notes.data!.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0"><span className="block truncate font-medium">{NOTIFICATION[n.kind]?.[lang] ?? n.kind}</span>{(n.payload as { title?: string }).title && <span className="block truncate text-xs text-[#6a7d77]">{(n.payload as { title?: string }).title}</span>}</span>
                <span className="shrink-0 text-xs text-[#6a7d77]">{formatDate(new Date(n.created_at))}</span>
              </li>))}</ul>
          )}
        </OsCard>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl bg-[#062321] p-5 text-white">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><span className="text-[#C8F36D]">✦</span>ECONERA Intelligence</h2>
          <p className="mt-1 text-xs text-white/60">{t("Rekomandime nga të dhënat reale të kompanisë suaj.", "Recommendations from your company's real data.")}</p>
          {tips.length === 0 ? <p className="mt-4 text-sm text-white/75">{t("Gjithçka në rregull për momentin.", "Everything is in order for now.")}</p> : (
            <ul className="mt-4 grid gap-2">{tips.map((x) => (
              <li key={x.title}><Link href={x.href} className="block rounded-xl bg-white/[0.07] px-4 py-3 hover:bg-white/[0.1]"><span className="block text-xs font-semibold text-[#C8F36D]">{x.title}</span><span className="text-sm text-white/85">{x.text}</span></Link></li>
            ))}</ul>
          )}
        </section>
        <OsCard title={t("Listimet në punë", "Listings in progress")} action={<Link href="/biznes-os/listimet" className="text-xs text-[#6a7d77] hover:text-[#0c2f2b]">{t("Të gjitha", "All")}</Link>}>
          {rows.filter((r) => ["review", "rejected", "draft"].includes(listingStatus(r))).length === 0 ? <p className="text-sm text-[#6a7d77]">{t("Asnjë listim në pritje.", "No listings in progress.")}</p> : (
            <ul className="divide-y divide-[#eef3f1]">{rows.filter((r) => ["review", "rejected", "draft"].includes(listingStatus(r))).slice(0, 5).map((r) => {
              const s = LISTING_STATUS[listingStatus(r)];
              return <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><Link href={`/inventari/${r.id}`} className="min-w-0 truncate font-medium hover:text-[#0f4a43]">{r.title}</Link><span className="shrink-0 text-xs text-[#6a7d77]">{s[lang]}</span></li>;
            })}</ul>
          )}
        </OsCard>
      </div>
    </div>
  );
}

function DemoOverview({ lang, crumb }: { lang: "sq" | "en"; crumb: string }) {
  const t = (sq: string, en: string) => tr(lang, sq, en);
  return (
    <div className="grid gap-6">
      <OsHeading crumb={crumb} title={t("Përmbledhja e biznesit", "Business overview")} lead={t("Monitoroni operacionet e kompanisë në një vend.", "Monitor your company's operations in one place.")}
        action={<><span className={`${btnPrimary} pointer-events-none opacity-80`}>+ {t("Transaksion i ri", "New transaction")}</span><span className={`${btnGhost} pointer-events-none`}>{t("Eksporto raportin", "Export report")}</span></>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{DEMO.kpis.map((k) => <Kpi key={k.en} label={lang === "en" ? k.en : k.sq} value={k.value} note={k.note[lang]} />)}</div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <OsCard title={t("Performanca e shitjeve (mijë €)", "Sales performance (€ thousands)")}><LineChart points={DEMO.sales.map((s) => s[2])} labels={DEMO.sales.map((s) => (lang === "en" ? s[1] : s[0]))} /></OsCard>
        <OsCard title={t("Aktiviteti i klientëve", "Recent customer activity")}>
          <ul className="divide-y divide-[#eef3f1]">{DEMO.activity.map((a) => (
            <li key={a.who} className="flex items-center justify-between gap-3 py-3 text-sm"><span><span className="block font-medium">{t("Klienti", "Customer")} {a.who}</span><span className="text-[#6a7d77]">{a[lang]}</span></span><span className="text-xs text-[#2f7a3a]">{a.status[lang]}</span></li>
          ))}</ul>
        </OsCard>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl bg-[#062321] p-5 text-white">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><span className="text-[#C8F36D]">✦</span>ECONERA Intelligence</h2>
          <p className="mt-1 text-xs text-white/60">{t("Rekomandime ilustruese", "Illustrative business recommendations")}</p>
          <ul className="mt-4 grid gap-2">{DEMO.insights.map((x) => <li key={x.en[0]} className="rounded-xl bg-white/[0.07] px-4 py-3"><span className="block text-xs font-semibold text-[#C8F36D]">{x[lang][0]}</span><span className="text-sm text-white/85">{x[lang][1]}</span></li>)}</ul>
        </section>
        <OsCard title={t("Pamja e magazinave", "Warehouse overview")}>
          <ul className="grid gap-4 pt-1">{DEMO.warehouses.map(([sq, en, pct]) => (
            <li key={en} className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-sm"><span>{lang === "en" ? en : sq}</span><span className="h-2 rounded-full bg-[#e9efec]"><span className="block h-2 rounded-full bg-[#3d7a5c]" style={{ width: `${pct}%` }} /></span><span className="text-right text-xs text-[#6a7d77]">{pct}%</span></li>
          ))}</ul>
        </OsCard>
      </div>
    </div>
  );
}
