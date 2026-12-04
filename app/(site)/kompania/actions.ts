"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { regions, uuid } from "@/lib/data";
import { requireAccount } from "@/lib/supabase";

const companyInput = z.object({
  name: z.string().trim().min(2).max(100),
  region: z.union([z.enum(regions), z.literal("")]).transform((v) => v || null),
});

/** First visit: create the company workspace (the signed-in person becomes its owner) and start the business
 * verification as a draft with the company's NIPT, so the reviewer only needs the documents. */
export async function setupCompany(form: FormData) {
  const { db, user } = await requireAccount();
  const input = companyInput.extend({ nipt: z.string().trim().toUpperCase().regex(/^[A-Z][0-9]{8}[A-Z]$/) }).safeParse(Object.fromEntries(form));
  if (!input.success) redirect(`/biznes-os?status=${input.error.issues.some((i) => i.path[0] === "nipt") ? "nipt" : "invalid"}`);
  const { data, error } = await db.rpc("create_organization", { organization_name: input.data.name, organization_region: input.data.region });
  if (error || !uuid.safeParse(data).success) redirect("/biznes-os?status=failed");
  const { data: existing } = await db.from("seller_verifications").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!existing) await db.from("seller_verifications").insert({ kind: "business", legal_name: input.data.name, country: "AL", registration_number: input.data.nipt });
  redirect("/biznes-os?status=company-created");
}

export async function joinCompany(form: FormData) {
  const { db } = await requireAccount();
  const code = z.string().trim().pipe(uuid).safeParse(form.get("code"));
  if (!code.success) redirect("/biznes-os?status=invalid");
  const { data, error } = await db.rpc("accept_organization_invitation", { invitation_code: code.data });
  if (error) redirect("/biznes-os?status=failed");
  if (!uuid.safeParse(data).success) redirect("/biznes-os?status=invite-unavailable");
  redirect("/biznes-os?status=organization-joined");
}

export async function updateCompany(form: FormData) {
  const { db } = await requireAccount();
  const input = companyInput.extend({ organization: uuid }).safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/biznes-os/cilesimet?status=invalid");
  const { data, error } = await db.rpc("update_company", { target_organization: input.data.organization, company_name: input.data.name, company_region: input.data.region ?? "" });
  if (error || data !== true) redirect("/biznes-os/cilesimet?status=failed");
  revalidatePath("/biznes-os", "layout");
  redirect("/biznes-os/cilesimet?status=saved");
}

export type InviteState = { kind: "idle" | "invalid" | "failed" } | { kind: "issued"; code: string; email: string };

export async function inviteMember(_previous: InviteState, form: FormData): Promise<InviteState> {
  const { db } = await requireAccount();
  const input = z.object({ organization: uuid, email: z.string().trim().max(254).pipe(z.email()) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { kind: "invalid" };
  const { data, error } = await db.rpc("issue_organization_invitation", { target_organization: input.data.organization, recipient: input.data.email });
  const code = uuid.safeParse(data);
  if (error || !code.success) return { kind: "failed" };
  revalidatePath("/biznes-os/ekipi");
  return { kind: "issued", code: code.data, email: input.data.email.toLowerCase() };
}

export async function removeMember(form: FormData) {
  const { db } = await requireAccount();
  const input = z.object({ organization: uuid, member: uuid }).safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/biznes-os/ekipi?status=invalid");
  const { data, error } = await db.rpc("remove_company_member", { target_organization: input.data.organization, member: input.data.member });
  redirect(`/biznes-os/ekipi?status=${error || data !== true ? "failed" : "member-removed"}`);
}

export async function cancelInvitation(form: FormData) {
  const { db } = await requireAccount();
  const input = z.object({ organization: uuid, email: z.string().trim().max(254) }).safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/biznes-os/ekipi?status=invalid");
  const { data, error } = await db.rpc("cancel_company_invitation", { target_organization: input.data.organization, recipient: input.data.email });
  redirect(`/biznes-os/ekipi?status=${error || data !== true ? "failed" : "invite-cancelled"}`);
}
