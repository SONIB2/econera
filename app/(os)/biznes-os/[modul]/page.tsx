import { notFound } from "next/navigation";
import { OsCard, OsHeading } from "@/components/os/ui";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { moduleBySlug } from "@/lib/os/modules";

export default async function PlannedModule({ params }: { params: Promise<{ modul: string }> }) {
  const [{ modul }, lang] = await Promise.all([params, getLang()]);
  const m = moduleBySlug(modul);
  if (!m) notFound();
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const name = lang === "en" ? m.en : m.sq;
  return (
    <div className="grid gap-6">
      <OsHeading crumb={`Business OS / ${name}`} title={name} />
      <OsCard>
        <span className="inline-flex rounded-full bg-[#eef3f1] px-2.5 py-1 text-xs font-semibold text-[#5b6f69]">{t("Në plan", "Planned")}</span>
        <p className="mt-3 max-w-xl text-sm text-[#5b6f69]">{t("Ky modul nuk është ende aktiv. Do të shfaqet këtu kur të jetë ndërtuar dhe testuar.", "This module is not active yet. It will appear here once it is built and tested.")}</p>
      </OsCard>
    </div>
  );
}
