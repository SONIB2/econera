import { redirect } from "next/navigation";
import { homeFor } from "@/lib/account-role";
import { sessionDatabase } from "@/lib/supabase";
import { CompanyAuth } from "@/components/company/company-auth";
import { AuthForm } from "@/components/site/auth-form";

export const metadata = { title: "Regjistrohu", robots: { index: false, follow: false } };

export default async function Register({ searchParams }: { searchParams: Promise<{ status?: string; lloji?: string; plani?: string }> }) {
  const { status, lloji, plani } = await searchParams;
  // Already signed in: the login and sign-up forms are never shown again, the person goes straight to their workspace.
  const db = await sessionDatabase();
  const user = db ? (await db.auth.getUser()).data.user : null;
  if (user?.email_confirmed_at) redirect(homeFor(user.user_metadata));
  if (lloji === "kompani" || lloji === "furnitor") return <CompanyAuth mode="register" status={status} plan={plani} />;
  return <AuthForm mode="register" status={status} role={lloji} plan={plani} />;
}
