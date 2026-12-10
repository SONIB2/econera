import Link from "next/link";
import { requestRecovery, updatePassword } from "@/app/(legacy)/account-actions";
import { messages } from "@/components/ui";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";

const NOTICE_EN: Record<string, string> = {
  invalid: "Check the form and try again. Both passwords must match and have at least 12 characters.",
  unavailable: "The service is not configured yet.",
  email: "If the address can be used, you will receive an email with a link. Open it on any device.",
  failed: "The request could not be completed. Try again later.",
};

/** Password recovery (send a link) and new password (after the link), in the current site design. */
export async function PasswordForm({ mode, status }: { mode: "recovery" | "update"; status?: string }) {
  const lang = await getLang();
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const recovery = mode === "recovery";
  const notice = status && Object.hasOwn(messages, status) ? (lang === "en" && NOTICE_EN[status]) || messages[status] : null;
  const input = "h-12 w-full rounded-xl border border-line bg-bg px-4 text-base outline-none transition focus:border-lime";
  return (
    <section className="container-x grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <div className="lg:sticky lg:top-28">
        <p className="eyebrow">{t("Llogaria", "Account")}</p>
        <h1 className="display mt-3 text-5xl md:text-6xl">{recovery ? t("Rivendos fjalëkalimin.", "Reset your password.") : t("Fjalëkalim i ri.", "New password.")}</h1>
        <p className="lead mt-5 max-w-md">{recovery
          ? t("Shkruaj email-in e llogarisë. Të dërgojmë një lidhje që hapet në çdo pajisje dhe vlen një herë.", "Enter your account email. We'll send a link that opens on any device and works once.")
          : t("Zgjidh një fjalëkalim të ri me të paktën 12 karaktere. Pas ruajtjes hyn direkt në llogari.", "Choose a new password with at least 12 characters. After saving you go straight into your account.")}</p>
      </div>
      <form action={recovery ? requestRecovery : updatePassword} className="card grid gap-5 p-6 md:p-8">
        {recovery ? (
          <label className="grid gap-2 text-sm"><span className="font-medium">Email</span><input name="email" type="email" autoComplete="email" required maxLength={254} className={input} placeholder={t("emri@kompania.al", "name@company.com")} /></label>
        ) : (
          <>
            <label className="grid gap-2 text-sm"><span className="font-medium">{t("Fjalëkalimi i ri", "New password")}</span><input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={72} className={input} /><span className="text-xs text-ink-2">{t("Të paktën 12 karaktere.", "At least 12 characters.")}</span></label>
            <label className="grid gap-2 text-sm"><span className="font-medium">{t("Përsërit fjalëkalimin", "Repeat the password")}</span><input name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={72} className={input} /></label>
          </>
        )}
        {notice && <p role="status" className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-sm">{notice}</p>}
        <button className="btn-primary w-full">{recovery ? t("Dërgo lidhjen", "Send the link") : t("Ruaj dhe hyr", "Save and continue")}</button>
        <p className="text-center text-sm text-ink-2"><Link href="/hyr" className="underline-offset-4 hover:text-ink hover:underline">{t("Kthehu te hyrja", "Back to log in")}</Link></p>
      </form>
    </section>
  );
}
