import { CompanyAuth } from "@/components/company/company-auth";
import { AuthForm } from "@/components/site/auth-form";

export const metadata = { title: "Regjistrohu", robots: { index: false, follow: false } };

export default async function Register({ searchParams }: { searchParams: Promise<{ status?: string; lloji?: string; plani?: string }> }) {
  const { status, lloji, plani } = await searchParams;
  if (lloji === "kompani") return <CompanyAuth mode="register" status={status} plan={plani} />;
  return <AuthForm mode="register" status={status} role={lloji} plan={plani} />;
}
