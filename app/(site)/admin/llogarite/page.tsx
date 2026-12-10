import { formatDate } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { requireStaff } from "@/lib/verify/staff";

export const metadata = { title: "Llogaritë" };
export const dynamic = "force-dynamic";

type Row = { id: string; email: string; created_at: string; confirmed_at: string | null; last_sign_in_at: string | null; account: "company" | "supplier" | "buyer"; company_name: string | null; nipt: string | null; region: string | null; plan: string | null; organization: string | null; verification: string | null };

/** Every sign-up, newest first: who registered, as what, with which NIPT, and whether the email is confirmed. */
export default async function AdminAccounts({ searchParams }: { searchParams: Promise<{ q?: string; lloji?: string }> }) {
  const s = await requireStaff(["seller_officer", "support"]);
  const lang = await getLang();
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const { q, lloji } = await searchParams;
  const search = (q ?? "").trim().slice(0, 80);
  const { data, error } = await s.db.rpc("admin_accounts", { search: search || null, max_rows: 500 });
  const all = (data ?? []) as Row[];
  const rows = lloji === "company" || lloji === "buyer" ? all.filter((r) => (lloji === "company" ? r.account !== "buyer" : r.account === "buyer")) : all;
  const ACCOUNT = { company: t("Kompani", "Company"), supplier: t("Furnitor", "Supplier"), buyer: t("Blerës", "Buyer") };
  const week = Date.parse(all[0]?.created_at ?? "") ? all.filter((r) => Date.parse(r.created_at) > Date.parse(all[0].created_at) - 7 * 864e5).length : 0;
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="display text-4xl md:text-5xl">{t("Llogaritë", "Accounts")}</h1>
        <p className="mt-2 text-sm text-ink-2">{t("Çdo regjistrim në ECONERA: kompanitë me NIPT-in, blerësit dhe gjendja e konfirmimit të email-it.", "Every ECONERA sign-up: companies with their NIPT, buyers, and email confirmation status.")}</p>
      </header>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[[t("Gjithsej", "Total"), all.length], [t("Kompani", "Companies"), all.filter((r) => r.account !== "buyer").length], [t("Blerës", "Buyers"), all.filter((r) => r.account === "buyer").length], [t("Pa konfirmuar email-in", "Email not confirmed"), all.filter((r) => !r.confirmed_at).length]].map(([l, n]) => (
          <div key={String(l)} className="card p-4"><span className="text-xs text-ink-2">{l}</span><span className="display mt-2 block text-4xl tabular-nums">{n}</span></div>
        ))}
      </div>
      <form className="flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={search} placeholder={t("Kërko email, kompani ose NIPT", "Search email, company or NIPT")} className="h-10 min-w-64 flex-1 rounded-lg border border-line bg-card px-3 text-sm" />
        <select name="lloji" defaultValue={lloji ?? ""} className="h-10 rounded-lg border border-line bg-card px-3 text-sm">
          <option value="">{t("Të gjitha", "All")}</option><option value="company">{t("Kompani / furnitorë", "Companies / suppliers")}</option><option value="buyer">{t("Blerës", "Buyers")}</option>
        </select>
        <button className="btn-primary">{t("Kërko", "Search")}</button>
      </form>
      {error ? <p role="alert" className="card p-4 text-sm">{t("Lista nuk u ngarkua. Provo përsëri.", "The list could not load. Try again.")}</p> : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-sm">
            <thead><tr className="border-b border-line text-left text-xs text-ink-2">{[t("Regjistruar", "Registered"), "Email", t("Lloji", "Type"), t("Kompania", "Company"), "NIPT", t("Plani", "Plan"), t("Email-i", "Email status"), t("Hyrja e fundit", "Last sign-in")].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-6 text-ink-2">{t("Asnjë llogari.", "No accounts.")}</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0 align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-ink-2">{formatDate(new Date(r.created_at))}</td>
                  <td className="px-4 py-3 font-medium">{r.email}</td>
                  <td className="px-4 py-3">{ACCOUNT[r.account]}</td>
                  <td className="px-4 py-3">{r.organization ?? r.company_name ?? "—"}{r.region && <span className="block text-xs text-ink-2">{r.region}</span>}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.nipt ?? "—"}</td>
                  <td className="px-4 py-3">{r.plan ?? "—"}</td>
                  <td className="px-4 py-3">{r.confirmed_at ? t("Konfirmuar", "Confirmed") : <strong>{t("Pa konfirmuar", "Not confirmed")}</strong>}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-2">{r.last_sign_in_at ? formatDate(new Date(r.last_sign_in_at)) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {week > 0 && <p className="text-xs text-ink-2">{t(`${week} regjistrime në 7 ditët e fundit.`, `${week} sign-ups in the last 7 days.`)}</p>}
    </div>
  );
}
