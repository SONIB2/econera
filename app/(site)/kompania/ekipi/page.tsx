import { redirect } from "next/navigation";
import { cancelInvitation, removeMember } from "@/app/(site)/kompania/actions";
import { CompanyInviteForm } from "@/components/company/invite-form";
import { PortalHeading, PortalNotice, StatusPill } from "@/components/company/ui";
import { loadCompany } from "@/lib/company";
import { formatDate } from "@/lib/format";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";

export const metadata = { title: "Ekipi" };
type Member = { user_id: string; role: "owner" | "member"; joined_at: string; display_name: string | null; email: string };
type Invite = { email: string; expires_at: string; accepted_at: string | null };

export default async function CompanyTeam({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [c, lang, { status }] = await Promise.all([loadCompany(), getLang(), searchParams]);
  if (!c.company) redirect("/biznes-os");
  const company = c.company;
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const [team, invites] = await Promise.all([
    c.db.rpc("company_team", { target_organization: company.id }),
    c.isOwner ? c.db.rpc("company_invitations", { target_organization: company.id }) : Promise.resolve({ data: [] as Invite[], error: null }),
  ]);
  const members = (team.data ?? []) as Member[];
  const pending = (invites.data ?? []) as Invite[]; // the database returns only open invitations

  return (
    <>
      <PortalHeading title={t("Ekipi", "Team")} lead={t("Kush punon në llogarinë e kompanisë. Secili hyn me emailin e vet; pronari fton dhe heq anëtarët.", "Who works in the company account. Everyone logs in with their own email; the owner invites and removes members.")} />
      <PortalNotice status={status} lang={lang} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="anetaret" className="card p-6">
          <h2 id="anetaret" className="text-xl font-semibold">{t("Anëtarët", "Members")}</h2>
          {team.error ? <p className="mt-3 text-sm text-ink-2">{t("Ekipi nuk u ngarkua.", "The team didn't load.")}</p> : (
            <ul className="mt-3 divide-y divide-line">{members.map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0"><span className="block truncate font-medium">{m.display_name || m.email}{m.user_id === c.user.id && <span className="text-ink-2"> ({t("ju", "you")})</span>}</span>
                  <span className="block truncate text-sm text-ink-2">{m.display_name ? `${m.email} · ` : ""}{t("që nga", "since")} {formatDate(new Date(m.joined_at))}</span></span>
                <span className="flex items-center gap-3">
                  <StatusPill tone={m.role === "owner" ? "ok" : "muted"}>{m.role === "owner" ? t("Pronar", "Owner") : t("Anëtar", "Member")}</StatusPill>
                  {c.isOwner && m.role === "member" && (
                    <form action={removeMember}><input type="hidden" name="organization" value={company.id} /><input type="hidden" name="member" value={m.user_id} />
                      <button className="text-sm text-ink-2 underline-offset-4 hover:text-ink hover:underline">{t("Hiq", "Remove")}</button></form>
                  )}
                </span>
              </li>
            ))}</ul>
          )}
          {pending.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-semibold">{t("Ftesa në pritje", "Pending invitations")}</h3>
              <ul className="mt-2 divide-y divide-line">{pending.map((i) => (
                <li key={i.email + i.expires_at} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0 truncate">{i.email}<span className="block text-xs text-ink-2">{t("skadon", "expires")} {formatDate(new Date(i.expires_at))}</span></span>
                  <form action={cancelInvitation}><input type="hidden" name="organization" value={company.id} /><input type="hidden" name="email" value={i.email} />
                    <button className="text-ink-2 underline-offset-4 hover:text-ink hover:underline">{t("Anulo", "Cancel")}</button></form>
                </li>
              ))}</ul>
            </>
          )}
        </section>
        {c.isOwner ? <CompanyInviteForm organization={company.id} />
          : <div className="card p-6 text-sm text-ink-2">{t("Vetëm pronari i kompanisë mund të ftojë ose heqë anëtarë.", "Only the company owner can invite or remove members.")}</div>}
      </div>
      <p className="text-sm text-ink-2">{t("Listimet dhe kërkesat për ofertë mbeten të lidhura me personin që i krijoi; secili anëtar sheh të vetat.", "Listings and quote requests stay linked to the person who created them; each member sees their own.")}</p>
    </>
  );
}
