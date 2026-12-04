import { DemoGate } from "@/components/os/demo-gate";
import { Kpi, OsCard, OsHeading } from "@/components/os/ui";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { DEMO } from "@/lib/os/demo";
import { osContext } from "@/lib/os/session";

export const metadata = { title: "Klientët" };

export default async function OsCustomers() {
  const [c, lang] = await Promise.all([osContext(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const head = <OsHeading crumb={t("Komerciale / Klientët", "Commercial / Customers")} title={t("Klientët", "Customers")} lead={t("Profilet e klientëve, ofertat dhe historiku.", "Customer profiles, quotations and history.")} />;
  if (!c.demo) return <div className="grid gap-6">{head}<DemoGate lang={lang} title={t("CRM për klientët", "Customer CRM")} back="/biznes-os/klientet" /></div>;
  const x = DEMO.customer;
  return (
    <div className="grid gap-6">
      {head}
      <div className="grid grid-cols-3 gap-3">
        <Kpi label={t("Klientë gjithsej", "Total customers")} value={DEMO.customers.total} />
        <Kpi label={t("Të rinj këtë muaj", "New this month")} value={DEMO.customers.newThisMonth} />
        <Kpi label={t("Mundësi të hapura", "Open leads")} value={DEMO.customers.leads} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <OsCard>
          <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[#e6f0e8] font-semibold text-[#0f4a43]">DC</span><div><p className="font-semibold">{x.name}</p><p className="text-xs text-[#6a7d77]">{t("Klient", "Customer")} {x.id}</p></div></div>
          <dl className="mt-5 grid grid-cols-2 gap-3">{x.stats.map(([sq, en, v]) => <div key={en} className="rounded-xl bg-[#f6f9f7] p-3"><dt className="text-xs text-[#6a7d77]">{lang === "en" ? en : sq}</dt><dd className="mt-1 text-lg font-semibold">{v}</dd></div>)}</dl>
        </OsCard>
        <OsCard title={t("Historiku", "Timeline")}>
          <ol className="relative ml-2 border-l border-[#dbe5e1]">{x.timeline.map(([sq, en, dsq, den]) => (
            <li key={en} className="mb-5 ml-5 last:mb-0"><span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-[#3d7a5c]" /><p className="text-sm font-medium">{lang === "en" ? en : sq}</p><p className="text-xs text-[#6a7d77]">{lang === "en" ? den : dsq}</p></li>
          ))}</ol>
        </OsCard>
      </div>
    </div>
  );
}
