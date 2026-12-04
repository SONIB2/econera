import Link from "next/link";

const TONE = {
  ok: "border-lime/40 bg-lime/[0.12] text-ink",
  warn: "border-line bg-bg-2 text-ink",
  err: "border-ink/30 bg-ink/[0.06] text-ink",
  muted: "border-line text-ink-2",
} as const;
const DOT = { ok: "bg-lime", warn: "border border-ink-2", err: "bg-ink", muted: "bg-ink-2/40" } as const;

export function StatusPill({ tone, children }: { tone: keyof typeof TONE; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE[tone]}`}><span aria-hidden className={`size-1.5 rounded-full ${DOT[tone]}`} />{children}</span>;
}

export function PortalHeading({ title, lead, action }: { title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="display text-3xl md:text-4xl">{title}</h1>{lead && <p className="mt-2 max-w-2xl text-ink-2">{lead}</p>}</div>
      {action}
    </div>
  );
}

export function EmptyState({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-2">{text}</p>
      {href && cta && <Link href={href} className="btn-primary mt-5 inline-flex">{cta}</Link>}
    </div>
  );
}

const MESSAGES: Record<string, [string, string]> = {
  "company-created": ["Hapësira e kompanisë u krijua.", "Your company workspace is ready."],
  "organization-joined": ["U bashkuat me ekipin e kompanisë.", "You joined the company team."],
  "invite-unavailable": ["Kodi nuk mund të përdoret me këtë llogari. Kontrolloni emailin me të cilin u ftuat.", "This code can't be used with this account. Check the email you were invited with."],
  "member-removed": ["Anëtari u hoq nga ekipi.", "The member was removed from the team."],
  "invite-cancelled": ["Ftesa u anulua.", "The invitation was cancelled."],
  saved: ["Ndryshimet u ruajtën.", "Changes saved."],
  nipt: ["Kontrolloni NIPT-in: një shkronjë, tetë shifra, një shkronjë (p.sh. L12345678A).", "Check the NIPT: one letter, eight digits, one letter (e.g. L12345678A)."],
  invalid: ["Kontrolloni të dhënat dhe provoni përsëri.", "Check the details and try again."],
  failed: ["Veprimi nuk u krye. Provoni përsëri pas pak.", "That didn't work. Please try again shortly."],
};

export function PortalNotice({ status, lang }: { status?: string; lang: "sq" | "en" }) {
  const m = status && MESSAGES[status];
  if (!m) return null;
  return <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{m[lang === "en" ? 1 : 0]}</p>;
}
