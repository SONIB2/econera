import { PasswordForm } from "@/components/auth/password-form";

export const metadata = { title: "Rivendos fjalëkalimin", robots: { index: false, follow: false } };

export default async function Recovery({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <PasswordForm mode="recovery" status={(await searchParams).status} />;
}
