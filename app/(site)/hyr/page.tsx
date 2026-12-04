import { CompanyAuth } from "@/components/company/company-auth";
import { ResendConfirmation } from "@/components/auth/resend-confirmation";
import { AuthForm } from "@/components/site/auth-form";

export const metadata = { title: "Hyr", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ status?: string; availability?: string; quotation?: string; lloji?: string }> }) {
  const { status, availability, quotation, lloji } = await searchParams;
  const resend = status === "link" || status === "credentials";
  if (lloji === "kompani") return <><CompanyAuth mode="login" status={status} />{resend && <ResendConfirmation />}</>;
  return <><AuthForm mode="login" role={lloji} status={status} availability={availability} quotation={quotation} />{resend && <ResendConfirmation />}</>;
}
