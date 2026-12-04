import Link from "next/link";
import { tr, type Lang } from "@/lib/lang";

/** Sign-up consents: terms and privacy are required; companies also confirm they may register the company; news is optional. */
export function Consents({ lang, company = false }: { lang: Lang; company?: boolean }) {
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const box = "mt-0.5 size-[18px] shrink-0 accent-[var(--color-lime)]";
  const link = "font-medium text-ink underline underline-offset-4";
  return (
    <fieldset className="grid gap-3 rounded-xl border border-line bg-bg p-4 text-sm text-ink-2">
      <legend className="sr-only">{t("Pëlqimet", "Consents")}</legend>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="terms" required className={box} />
        <span>{t("Pranoj ", "I accept the ")}<Link href="/kushtet" target="_blank" className={link}>{t("Kushtet e përdorimit", "Terms of Use")}</Link>{t(" dhe kam lexuar ", " and have read the ")}<Link href="/privatesia" target="_blank" className={link}>{t("Politikën e privatësisë", "Privacy Policy")}</Link>. <span className="text-ink">*</span></span>
      </label>
      {company && (
        <label className="flex items-start gap-3">
          <input type="checkbox" name="authority" required className={box} />
          <span>{t("Konfirmoj që jam i autorizuar ta regjistroj këtë kompani dhe që të dhënat janë të sakta.", "I confirm I am authorised to register this company and that the details are accurate.")} <span className="text-ink">*</span></span>
        </label>
      )}
      <label className="flex items-start gap-3">
        <input type="checkbox" name="news" className={box} />
        <span>{t("Dua të marr njoftime për risitë e ECONERA-s (opsionale, mund të çregjistrohem kurdo).", "Send me ECONERA product news (optional, unsubscribe any time).")}</span>
      </label>
      <p className="text-xs">{t("* E detyrueshme.", "* Required.")}</p>
    </fieldset>
  );
}
