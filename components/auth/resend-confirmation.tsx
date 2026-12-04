import { resendConfirmation } from "@/app/(legacy)/account-actions";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";

/** Shown under the login form when a confirmation link expired or the account is not confirmed yet. */
export async function ResendConfirmation() {
  const lang = await getLang();
  const t = (sq: string, en: string) => tr(lang, sq, en);
  return (
    <section className="container-x -mt-6 pb-14">
      <form action={resendConfirmation} className="card mx-auto grid max-w-xl gap-3 p-5 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="grid gap-1.5 text-sm"><span className="font-medium">{t("Lidhja skadoi? Dërgo sërish emailin e konfirmimit", "Link expired? Send the confirmation email again")}</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" className="h-11 w-full rounded-xl border border-line bg-bg px-3.5 text-ink focus:border-lime focus:outline-none" placeholder={t("emri@kompania.al", "name@company.com")} /></label>
        <button className="h-11 rounded-xl border border-line px-5 text-sm font-medium hover:border-lime">{t("Dërgo sërish", "Send again")}</button>
      </form>
    </section>
  );
}
