import Image from "next/image";
import { WelcomeForward } from "@/components/os/welcome-forward";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { osContext } from "@/lib/os/session";

export const metadata = { title: "Mirë se erdhe" };

/** Shown once right after a company signs in, then the Business OS dashboard opens by itself. */
export default async function Welcome({ searchParams }: { searchParams: Promise<{ verifikuar?: string }> }) {
  const [c, lang, { verifikuar }] = await Promise.all([osContext(), getLang(), searchParams]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const name = c.company?.name ?? c.signupName ?? t("kompania juaj", "your company");
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#062321] px-6 text-white">
      <WelcomeForward to="/biznes-os" />
      <div className="w-full max-w-md text-center">
        <Image src="/brand/logo-dark.svg" alt="ECONERA" width={481} height={66} className="mx-auto h-6 w-auto" priority />
        {verifikuar && <p className="mt-8 text-sm text-[#C8F36D]">{t("Email-i u verifikua me sukses.", "Your email has been verified.")}</p>}
        <h1 className={`${verifikuar ? "mt-3" : "mt-10"} text-3xl font-semibold tracking-tight sm:text-4xl`}>{t("Mirë se erdhe,", "Welcome,")}<span className="mt-1 block text-[#C8F36D]">{name}</span></h1>
        <p className="mt-4 text-sm text-white/70">{t("Po hapim Business OS-in tuaj…", "Opening your Business OS…")}</p>
        <div className="mx-auto mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10" aria-hidden><div className="h-full w-full origin-left animate-[osload_1.8s_linear_forwards] rounded-full bg-[#C8F36D] motion-reduce:animate-none" /></div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full load, see WelcomeForward */}
        <a href="/biznes-os" className="mt-8 inline-block text-sm text-white/80 underline underline-offset-4 hover:text-white">{t("Hap panelin tani", "Open the dashboard now")}</a>
      </div>
      <style>{"@keyframes osload{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
    </div>
  );
}
