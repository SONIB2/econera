import "server-only";
import { readMemberships, type Membership } from "@/lib/organizations";
import { requireAccount } from "@/lib/supabase";

export type CompanyVerification = { status: string; kind: "individual" | "business"; legal_name: string; registration_number: string | null; decision_reason: string | null } | null;

/** Everything the company portal needs about the signed-in person: their company (first membership), role, verification and plan. */
export async function loadCompany() {
  const { db, user } = await requireAccount();
  const [memberships, verification] = await Promise.all([
    readMemberships(db, user.id),
    db.from("seller_verifications").select("status,kind,legal_name,registration_number,decision_reason").eq("user_id", user.id).maybeSingle(),
  ]);
  const membership: Membership | null = memberships.data?.[0] ?? null;
  const meta = user.user_metadata ?? {};
  return {
    db,
    user,
    membership,
    company: membership?.organization ?? null,
    isOwner: membership?.role === "owner",
    verification: (verification.data ?? null) as CompanyVerification,
    plan: typeof meta.plan === "string" ? meta.plan : "falas",
    signupName: typeof meta.company_name === "string" ? meta.company_name : "",
    signupRegion: typeof meta.company_region === "string" ? meta.company_region : "",
    signupNipt: typeof meta.company_nipt === "string" ? meta.company_nipt : "",
    loadFailed: Boolean(memberships.error),
  };
}

export type ListingRow = { id: string; title: string; quantity: number; unit: string; unit_price: number; currency: string; publication: string; moderation: string; updated_at: string };

/** One status a person understands, from the two database fields. */
export function listingStatus(m: Pick<ListingRow, "publication" | "moderation">): "published" | "review" | "rejected" | "draft" | "archived" {
  if (m.publication === "archived") return "archived";
  if (m.publication === "published" && m.moderation === "approved") return "published";
  if (m.moderation === "pending") return "review";
  if (m.moderation === "rejected") return "rejected";
  return "draft";
}

export const LISTING_STATUS = {
  published: { sq: "Publikuar", en: "Published", tone: "ok" },
  review: { sq: "Në shqyrtim", en: "In review", tone: "warn" },
  rejected: { sq: "Kërkon ndryshime", en: "Needs changes", tone: "err" },
  draft: { sq: "Draft", en: "Draft", tone: "muted" },
  archived: { sq: "Arkivuar", en: "Archived", tone: "muted" },
} as const;

export const VERIFICATION_STATUS: Record<string, { sq: string; en: string; tone: "ok" | "warn" | "err" | "muted" }> = {
  none: { sq: "Pa verifikim", en: "Not verified", tone: "muted" },
  draft: { sq: "Draft", en: "Draft", tone: "muted" },
  submitted: { sq: "Dërguar për shqyrtim", en: "Submitted", tone: "warn" },
  under_review: { sq: "Në shqyrtim", en: "In review", tone: "warn" },
  info_required: { sq: "Kërkohen të dhëna", en: "Information needed", tone: "err" },
  approved: { sq: "E verifikuar", en: "Verified", tone: "ok" },
  rejected: { sq: "Refuzuar", en: "Rejected", tone: "err" },
  revoked: { sq: "Revokuar", en: "Revoked", tone: "err" },
  suspended: { sq: "Pezulluar", en: "Suspended", tone: "err" },
};
