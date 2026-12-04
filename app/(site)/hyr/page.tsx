import { CompanyAuth } from "@/components/company/company-auth";
import { AuthForm } from "@/components/site/auth-form";

export const metadata = { title: "Hyr", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ status?: string; availability?: string; quotation?: string; lloji?: string }> }) {
  const { status, availability, quotation, lloji } = await searchParams;
  if (lloji === "kompani") return <CompanyAuth mode="login" status={status} />;
  return <AuthForm mode="login" role={lloji} status={status} availability={availability} quotation={quotation} />;
}
