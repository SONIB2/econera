import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { requireAccount } from "@/lib/supabase";

export const metadata: Metadata = { title: "Email-i u verifikua", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Shown once, right after the confirmation link: the account is ready; where to go depends on the account type. */
export default async function EmailConfirmed() {
  const [{ user }, lang] = await Promise.all([requireAccount(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const meta = user.user_metadata ?? {};
  const next = meta.account === "kompani"
    ? { href: "/biznes-os", label: t("Vazhdo te hapësira e biznesit", "Continue to your business workspace"), note: t("Verifikimi i kompanisë bëhet veçmas: NIPT-i dhe dokumentet kontrollohen nga një person i ECONERA-s para se të publikoni listime.", "Company verification is separate: an ECONERA staff member checks your registration and documents before you can publish listings.") }
    : meta.role === "furnitor"
      ? { href: "/paneli", label: t("Vazhdo te paneli i shitësit", "Continue to your seller workspace"), note: t("Verifikimi i shitësit bëhet veçmas, para publikimit të listimeve.", "Seller verification is separate and happens before your listings go live.") }
      : { href: "/paneli", label: t("Vazhdo te paneli yt", "Continue to your dashboard"), note: null };

  return (
    <section className="container-x grid min-h-[70vh] place-items-center py-14">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-line bg-card px-7 py-10 text-center md:px-10">
        <Image src="/brand/logo-light.svg" alt="ECONERA" width={481} height={66} className="mx-auto h-6 w-auto dark:hidden" />
        <Image src="/brand/logo-dark.svg" alt="ECONERA" width={481} height={66} className="mx-auto hidden h-6 w-auto dark:block" />
        <p className="mt-2 text-[10px] tracking-[0.32em] text-ink-2">CONSTRUCTION INTELLIGENCE</p>
        <span aria-hidden className="mx-auto mt-8 grid size-16 place-items-center rounded-full bg-lime/[0.15] text-lime">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.5 2.5L16 9.5" /></svg>
        </span>
        <h1 className="display mt-6 text-3xl md:text-4xl">{t("Email-i u verifikua me sukses.", "Email successfully verified.")}</h1>
        <p className="mt-3 text-ink-2">{t("Llogaria juaj ECONERA është gati.", "Your ECONERA account is ready.")}</p>
        <Link href={next.href} className="btn-primary mt-8 inline-flex w-full justify-center">{next.label} <span aria-hidden className="ml-2">&rarr;</span></Link>
        {next.note && <p className="mt-5 text-sm text-ink-2">{next.note}</p>}
        <p className="mt-8 text-xs text-ink-2">{t("E ardhmja ndërtohet ndryshe.", "The future is built differently.")}</p>
      </div>
    </section>
  );
}
