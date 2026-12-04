import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyState, PortalHeading, StatusPill } from "@/components/company/ui";
import { loadCompany } from "@/lib/company";
import { formatDate, formatNumber } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";

export const metadata = { title: "Kërkesat për ofertë" };
type Quote = { id: string; material_id: string; material_title: string; buyer_id: string; seller_id: string; quantity: number; unit: string; fulfillment: string; message: string; created_at: string };

export default async function CompanyQuotes({ searchParams }: { searchParams: Promise<{ drejtimi?: string }> }) {
  const [c, lang, { drejtimi }] = await Promise.all([loadCompany(), getLang(), searchParams]);
  if (!c.company) redirect("/biznes-os");
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const sentTab = drejtimi === "derguar";
  const { data, error } = await c.db.from("quotation_requests").select("id,material_id,material_title,buyer_id,seller_id,quantity,unit,fulfillment,message,created_at")
    .eq(sentTab ? "buyer_id" : "seller_id", c.user.id).order("created_at", { ascending: false }).limit(100).returns<Quote[]>();

  return (
    <>
      <PortalHeading title={t("Kërkesat për ofertë", "Quote requests")} lead={t("Kërkesat që blerësit dërgojnë për stokun tuaj, dhe ato që kompania ka dërguar te shitës të tjerë.", "Requests buyers send for your stock, and the ones your company sent to other sellers.")} />
      <nav aria-label={t("Drejtimi", "Direction")}><ul className="flex gap-2">
        {[[false, t("Të marra", "Received"), "/biznes-os/ofertat"], [true, t("Të dërguara", "Sent"), "/biznes-os/ofertat?drejtimi=derguar"]].map(([isSent, label, href]) => (
          <li key={String(label)}><Link href={String(href)} aria-current={isSent === sentTab ? "page" : undefined} className={`inline-flex rounded-full border px-4 py-2 text-sm ${isSent === sentTab ? "border-lime bg-lime/[0.1] font-semibold" : "border-line text-ink-2 hover:text-ink"}`}>{String(label)}</Link></li>
        ))}
      </ul></nav>

      {error ? <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{t("Kërkesat nuk u ngarkuan. Rifreskoni faqen.", "Requests didn't load. Refresh the page.")}</p>
        : (data ?? []).length === 0 ? (sentTab
          ? <EmptyState title={t("Asnjë kërkesë e dërguar", "No requests sent")} text={t("Gjeni materiale në treg dhe kërkoni ofertë nga shitësi.", "Find materials in the marketplace and ask the seller for a quote.")} href="/treg" cta={t("Hap tregun", "Open marketplace")} />
          : <EmptyState title={t("Ende pa kërkesa", "No requests yet")} text={t("Kërkesat vijnë pasi listimet tuaja publikohen në treg.", "Requests arrive once your listings are published in the marketplace.")} href="/biznes-os/listimet" cta={t("Shiko listimet", "View listings")} />)
        : (
          <ul className="grid gap-3">{data!.map((q) => (
            <li key={q.id} className="card grid gap-3 p-5 md:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><Link href={`/treg/${q.material_id}`} className="font-semibold hover:text-lime">{q.material_title}</Link><StatusPill tone="muted">{q.fulfillment === "delivery" ? t("Dorëzim", "Delivery") : t("Marrje në vend", "Pickup")}</StatusPill></div>
                <p className="mt-1 text-sm text-ink-2">{formatNumber(q.quantity, 3)} {q.unit}</p>
                <p className="mt-3 whitespace-pre-line rounded-xl bg-bg-2 px-4 py-3 text-sm">{q.message}</p>
              </div>
              <p className="text-sm text-ink-2 md:text-right">{formatDate(new Date(q.created_at))}</p>
            </li>
          ))}</ul>
        )}
      <p className="text-sm text-ink-2">{t("Përgjigjja dhe negocimi brenda ECONERA nuk janë aktive ende; marrëveshja bëhet drejtpërdrejt mes palëve.", "Replying and negotiating inside ECONERA aren't active yet; the agreement is made directly between the parties.")}</p>
    </>
  );
}
