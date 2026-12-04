"use client";

import { useActionState, useState } from "react";
import { inviteMember, type InviteState } from "@/app/(site)/kompania/actions";
import { useLang } from "@/components/lang-provider";

/** The owner invites a colleague by email and gets a one-time code to share privately (valid 7 days). */
export function CompanyInviteForm({ organization }: { organization: string }) {
  const { t } = useLang();
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteMember, { kind: "idle" });
  const [copied, setCopied] = useState(false);
  const field = "h-11 w-full rounded-xl border border-line bg-bg px-3.5 text-ink focus:border-lime focus:outline-none";
  return (
    <form action={action} className="card grid content-start gap-4 p-6">
      <h2 className="text-xl font-semibold">{t("Fto një koleg", "Invite a colleague")}</h2>
      <input type="hidden" name="organization" value={organization} />
      <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Emaili i kolegut", "Colleague's email")}</span>
        <input name="email" type="email" required maxLength={254} autoComplete="off" className={field} placeholder={t("emri@kompania.al", "name@company.com")} /></label>
      <button className="btn-primary w-fit px-6" disabled={pending}>{pending ? t("Duke krijuar ftesën…", "Creating invitation…") : t("Krijo ftesën", "Create invitation")}</button>
      {state.kind === "invalid" && <p role="status" className="text-sm">{t("Kontrolloni adresën e emailit.", "Check the email address.")}</p>}
      {state.kind === "failed" && <p role="status" className="text-sm">{t("Ftesa nuk u krijua. Vetëm pronari i kompanisë mund të ftojë.", "The invitation wasn't created. Only the company owner can invite.")}</p>}
      {state.kind === "issued" && (
        <div role="status" className="grid gap-2 rounded-xl border border-lime/40 bg-lime/[0.07] p-4 text-sm">
          <p>{t(`Dërgojani këtë kod privatisht ${state.email}. Ai krijon llogari (ose hyn) me këtë email, hap www.econera.al/biznes-os dhe vendos kodin. Kodi skadon pas 7 ditësh.`, `Send this code privately to ${state.email}. They sign up (or log in) with that email, open www.econera.al/biznes-os and enter the code. It expires in 7 days.`)}</p>
          <div className="flex gap-2">
            <input readOnly value={state.code} onFocus={(e) => e.currentTarget.select()} className={`${field} font-mono text-xs`} aria-label={t("Kodi i ftesës", "Invitation code")} />
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(state.code).then(() => setCopied(true)); }} className="shrink-0 rounded-xl border border-line px-4 text-sm hover:border-lime">{copied ? t("U kopjua", "Copied") : t("Kopjo", "Copy")}</button>
          </div>
        </div>
      )}
    </form>
  );
}
