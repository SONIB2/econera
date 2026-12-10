"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { applicationOrigin, requireAccount, sessionDatabase } from "@/lib/supabase";
import { materialCategory, regions, uuid } from "@/lib/data";
import { homeFor, welcomeFor } from "@/lib/account-role";
import { getLang } from "@/lib/lang-server";

const email = z.string().trim().max(254).pipe(z.email());
const password = z.string().min(12).max(72).refine((value) => new TextEncoder().encode(value).length <= 72);
const role = z.enum(["furnitor", "bleres"]);
const plan = z.enum(["falas", "start", "rritje", "pro"]);

/** Version of the Terms of Use the person accepted (date of the /kushtet text). */
const TERMS_VERSION = "2026-11-26";
const consentsOf = (form: FormData) => ({ terms_version: TERMS_VERSION, terms_accepted_at: new Date().toISOString(), marketing_opt_in: form.get("news") === "on" });

/** Albanian NIPT: one letter, eight digits, one letter (e.g. L12345678A). */
const NIPT = /^[A-Z][0-9]{8}[A-Z]$/;

/** Company accounts: a supplier login that lands in the company portal; the company itself is created on first visit. */
export async function signUpCompany(form: FormData) {
  const parsed = z.object({
    email, password, plan: plan.optional(),
    company: z.string().trim().min(2).max(100),
    nipt: z.string().trim().toUpperCase().regex(NIPT),
    region: z.enum(regions),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/regjistrohu?lloji=kompani&status=${parsed.error.issues.some((i) => i.path[0] === "nipt") ? "nipt" : "invalid"}`);
  if (form.get("terms") !== "on" || form.get("authority") !== "on") redirect("/regjistrohu?lloji=kompani&status=terms");
  const db = await sessionDatabase();
  const origin = applicationOrigin();
  if (!db || !origin) redirect("/regjistrohu?lloji=kompani&status=unavailable");
  const { email: address, password: secret, plan: chosenPlan, company, nipt, region } = parsed.data;
  const metadata = { role: "furnitor", account: "kompani", plan: chosenPlan ?? "falas", company_name: company, company_nipt: nipt, company_region: region, lang: await getLang(), company_authority_confirmed: true, ...consentsOf(form) };
  const { data, error } = await db.auth.signUp({ email: address, password: secret, options: { data: metadata, emailRedirectTo: `${origin}/autentikim?flow=signup` } });
  if (error && error.status !== 422 && error.code !== "user_already_exists") redirect("/regjistrohu?lloji=kompani&status=failed");
  if (data.session && data.user?.email_confirmed_at) redirect("/biznes-os/mireseerdhe");
  redirect("/regjistrohu?lloji=kompani&status=email");
}

export async function signUp(form: FormData) {
  const parsed = z.object({ email, password, role: role.default("bleres"), plan: plan.optional() }).safeParse(Object.fromEntries(form));
  const kind = role.safeParse(form.get("role")).data ?? "bleres";
  // Suppliers always register as a company, with the business NIPT.
  if (kind === "furnitor") redirect("/regjistrohu?lloji=kompani");
  if (!parsed.success) redirect(`/regjistrohu?lloji=${kind}&status=invalid`);
  if (form.get("terms") !== "on") redirect(`/regjistrohu?lloji=${kind}&status=terms`);
  const db = await sessionDatabase();
  const origin = applicationOrigin();
  if (!db || !origin) redirect(`/regjistrohu?lloji=${kind}&status=unavailable`);
  const { email: address, password: secret, role: chosen, plan: chosenPlan } = parsed.data;
  const lang = await getLang();
  const consents = consentsOf(form);
  const metadata = chosen === "furnitor" ? { role: chosen, plan: chosenPlan ?? "falas", lang, ...consents } : { role: chosen, lang, ...consents };
  const { data, error } = await db.auth.signUp({ email: address, password: secret, options: { data: metadata, emailRedirectTo: `${origin}/autentikim?flow=signup` } });
  if (error && error.status !== 422 && error.code !== "user_already_exists") redirect(`/regjistrohu?lloji=${kind}&status=failed`);
  if (data.session && data.user?.email_confirmed_at) redirect(homeFor(data.user.user_metadata));
  redirect(`/regjistrohu?lloji=${kind}&status=email`);
}

export async function signIn(form: FormData) {
  const availability = form.get("availability");
  const quote = uuid.safeParse(form.get("quotation")).data;
  const category = materialCategory.safeParse(availability).data;
  const destination = quote ? `/materiale/${quote}/oferte` : category ? `/disponueshmeria?category=${category}` : availability === "all" ? "/disponueshmeria" : null;
  const context = quote ? `&quotation=${quote}` : category || availability === "all" ? `&availability=${category ?? "all"}` : "";
  const company = form.get("lloji") === "kompani" ? "&lloji=kompani" : "";
  const parsed = z.object({ email, password }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/hyr?status=invalid${context}${company}`);
  const db = await sessionDatabase();
  if (!db) redirect(`/hyr?status=unavailable${context}${company}`);
  const { data, error } = await db.auth.signInWithPassword(parsed.data);
  if (error || !data.user?.email_confirmed_at) redirect(`/hyr?status=credentials${context}${company}`);
  redirect(destination ?? welcomeFor(data.user.user_metadata));
}

export async function signOut() {
  const db = await sessionDatabase();
  if (!db) redirect("/hyr?status=unavailable");
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) redirect("/inventari?status=failed");
  redirect("/hyr");
}

export async function requestRecovery(form: FormData) {
  const parsed = email.safeParse(form.get("email"));
  if (!parsed.success) redirect("/llogaria/fjalekalimi?status=invalid");
  const db = await sessionDatabase();
  const origin = applicationOrigin();
  if (!db || !origin) redirect("/llogaria/fjalekalimi?status=unavailable");
  const { error } = await db.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${origin}/autentikim?flow=recovery` });
  if (error && error.code !== "user_not_found") redirect("/llogaria/fjalekalimi?status=failed");
  redirect("/llogaria/fjalekalimi?status=email");
}

export async function updatePassword(form: FormData) {
  const { db } = await requireAccount();
  const parsed = password.safeParse(form.get("password"));
  if (!parsed.success || parsed.data !== form.get("confirm")) redirect("/llogaria/fjalekalimi/i-ri?status=invalid");
  const { data, error } = await db.auth.updateUser({ password: parsed.data });
  if (error) redirect("/llogaria/fjalekalimi/i-ri?status=failed");
  // Stay signed in here; every other device is signed out.
  await db.auth.signOut({ scope: "others" });
  redirect(welcomeFor(data.user?.user_metadata));
}

/** Sends the confirmation email again (expired or lost link). Same answer whether or not the address exists. */
export async function resendConfirmation(form: FormData) {
  const parsed = email.safeParse(form.get("email"));
  if (!parsed.success) redirect("/hyr?status=invalid&dergo=1");
  const db = await sessionDatabase();
  const origin = applicationOrigin();
  if (!db || !origin) redirect("/hyr?status=unavailable");
  await db.auth.resend({ type: "signup", email: parsed.data, options: { emailRedirectTo: `${origin}/autentikim?flow=signup` } });
  redirect("/hyr?status=email");
}
