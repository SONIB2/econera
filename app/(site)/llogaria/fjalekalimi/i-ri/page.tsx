import { PasswordForm } from "@/components/auth/password-form";
import { requireAccount } from "@/lib/supabase";

export const metadata = { title: "Fjalëkalim i ri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function UpdatePassword({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAccount();
  return <PasswordForm mode="update" status={(await searchParams).status} />;
}
