import Link from "next/link";
import { EmptyState, PortalHeading, StatusPill } from "@/components/company/ui";
import { LISTING_STATUS, listingStatus, loadCompany, type ListingRow } from "@/lib/company";
import { formatDate, formatNumber } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { redirect } from "next/navigation";

export const metadata = { title: "Listimet" };
type Key = keyof typeof LISTING_STATUS;

export default async function CompanyListings({ searchParams }: { searchParams: Promise<{ statusi?: string; q?: string }> }) {
  const [c, lang, { statusi, q }] = await Promise.all([loadCompany(), getLang(), searchParams]);
  if (!c.company) redirect("/biznes-os");
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const search = (q ?? "").trim().slice(0, 80).replace(/[%_,()]/g, " ");
  let query = c.db.from("materials").select("id,title,quantity,unit,unit_price,currency,publication,moderation,updated_at").eq("owner_id", c.user.id);
  if (search) query = query.ilike("title", `%${search}%`);
  const { data, error } = await query.order("updated_at", { ascending: false }).limit(500).returns<ListingRow[]>();
  const rows = (data ?? []).map((r) => ({ ...r, status: listingStatus(r) }));
  const filter = (Object.keys(LISTING_STATUS) as Key[]).includes(statusi as Key) ? (statusi as Key) : null;
  const shown = filter ? rows.filter((r) => r.status === filter) : rows.filter((r) => r.status !== "archived");
  const tabs: [Key | null, string][] = [[null, t("Aktive", "Active")], ...(Object.keys(LISTING_STATUS) as Key[]).map((k) => [k, LISTING_STATUS[k][lang]] as [Key, string])];

  return (
    <>
      <PortalHeading title={t("Listimet", "Listings")} lead={t("Stoku i kompanisë dhe ku ndodhet secili listim në shqyrtim. Çdo listim kontrollohet nga një person para publikimit.", "Your company's stock and where each listing is in review. Every listing is checked by a person before it goes live.")}
        action={<div className="flex flex-wrap gap-2"><Link href="/shit" className="btn-primary">{t("Listim i ri", "New listing")}</Link><Link href="/shit?import=1" className="inline-flex h-12 items-center rounded-full border border-line px-5 text-sm font-medium hover:border-lime">{t("Importo me CSV", "Import CSV")}</Link></div>} />

      <nav aria-label={t("Filtro sipas statusit", "Filter by status")} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ul className="flex gap-2">{tabs.map(([k, label]) => {
          const n = k ? rows.filter((r) => r.status === k).length : rows.filter((r) => r.status !== "archived").length;
          const active = k === filter;
          return <li key={label} className="shrink-0"><Link href={k ? `/biznes-os/listimet?statusi=${k}` : "/biznes-os/listimet"} aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${active ? "border-lime bg-lime/[0.1] font-semibold" : "border-line text-ink-2 hover:text-ink"}`}>{label}<span className="text-xs text-ink-2">{n}</span></Link></li>;
        })}</ul>
      </nav>

      {error ? <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{t("Listimet nuk u ngarkuan. Rifreskoni faqen.", "Listings didn't load. Refresh the page.")}</p>
        : rows.length === 0 && search ? <EmptyState title={t(`Asnjë listim për "${search}"`, `No listings match "${search}"`)} text={t("Provoni një fjalë tjetër.", "Try another word.")} />
        : rows.length === 0 ? <EmptyState title={t("Ende pa listime", "No listings yet")} text={t("Shtoni materialin e parë me foto, ose importoni gjithë stokun me një skedar CSV/Excel.", "Add your first material with photos, or import all your stock with a CSV/Excel file.")} href="/shit" cta={t("Listim i ri", "New listing")} />
        : shown.length === 0 ? <EmptyState title={t("Asnjë listim me këtë status", "No listings with this status")} text={t("Zgjidhni një filtër tjetër.", "Choose another filter.")} />
        : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-card">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="text-xs text-ink-2"><tr className="border-b border-line">
                {[t("Materiali", "Material"), t("Sasia", "Quantity"), t("Çmimi", "Price"), t("Statusi", "Status"), t("Përditësuar", "Updated"), ""].map((h, i) => <th key={i} className="px-4 py-3 font-medium">{h}</th>)}
              </tr></thead>
              <tbody>{shown.map((r) => {
                const s = LISTING_STATUS[r.status];
                return (
                  <tr key={r.id} className="border-b border-line/60 last:border-0">
                    <td className="max-w-[18rem] px-4 py-3"><Link href={`/inventari/${r.id}`} className="block truncate font-medium hover:text-lime">{r.title}</Link></td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatNumber(r.quantity, 3)} {r.unit}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatNumber(r.unit_price, 2)} {r.currency}/{r.unit}</td>
                    <td className="px-4 py-3"><StatusPill tone={s.tone}>{s[lang]}</StatusPill></td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-2">{formatDate(new Date(r.updated_at))}</td>
                    <td className="px-4 py-3 text-right"><Link href={`/inventari/${r.id}`} className="font-medium text-lime underline-offset-4 hover:underline">{t("Menaxho", "Manage")}</Link></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      {c.verification?.status !== "approved" && rows.length > 0 && <p className="text-sm text-ink-2">{t("Draftet mund të dërgohen për shqyrtim pasi kompania të verifikohet.", "Drafts can be submitted for review once the company is verified.")} <Link href="/verifikimi?lloji=business" className="font-medium text-ink underline underline-offset-4">{t("Verifikimi", "Verification")}</Link></p>}
    </>
  );
}
