import { DemoGate } from "@/components/os/demo-gate";
import { btnGhost, btnPrimary, Kpi, OsCard, OsHeading } from "@/components/os/ui";
import { tr } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";
import { DEMO, STOCK_STATUS } from "@/lib/os/demo";
import { osContext } from "@/lib/os/session";

export const metadata = { title: "Inventari" };

export default async function OsInventory() {
  const [c, lang] = await Promise.all([osContext(), getLang()]);
  const t = (sq: string, en: string) => tr(lang, sq, en);
  const head = <OsHeading crumb={t("Operacionet / Inventari", "Operations / Inventory")} title={t("Inventari", "Inventory")} lead={t("Menaxhoni produktet, stokun dhe magazinat.", "Manage products, stock and warehouses.")}
    action={c.demo ? <><span className={`${btnPrimary} pointer-events-none opacity-80`}>+ {t("Shto produkt", "Add product")}</span><span className={`${btnGhost} pointer-events-none`}>{t("Importo CSV", "Import CSV")}</span></> : undefined} />;
  if (!c.demo) return <div className="grid gap-6">{head}<DemoGate lang={lang} title={t("Inventari me magazina", "Warehouse inventory")} back="/biznes-os/inventari" /></div>;
  return (
    <div className="grid gap-6">
      {head}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t("SKU gjithsej", "Total SKUs")} value={DEMO.inventoryTotal} />
        <Kpi label={t("Vlera e stokut", "Stock value")} value="€8.42M" />
        <Kpi label={t("Stok i ulët", "Low stock")} value="32" />
        <Kpi label={t("Tepricë", "Surplus")} value="284" />
      </div>
      <OsCard title={t("Produktet", "Products")} action={<span className="text-xs text-[#6a7d77]">{t(`Shfaqen 5 nga ${DEMO.inventoryTotal}`, `Showing 5 of ${DEMO.inventoryTotal}`)}</span>}>
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-[#eef3f1] text-left text-xs text-[#6a7d77]">{[t("Produkti", "Product"), "SKU", t("Stoku", "Stock"), t("Vendndodhja", "Location"), t("Statusi", "Status")].map((h) => <th key={h} className="px-5 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody>{DEMO.inventory.map((r) => { const s = STOCK_STATUS[r.status as keyof typeof STOCK_STATUS]; return (
              <tr key={r.sku} className="border-b border-[#eef3f1] last:border-0"><td className="px-5 py-3 font-medium">{lang === "en" ? r.en : r.name}</td><td className="px-5 py-3 text-[#5b6f69]">{r.sku}</td><td className="px-5 py-3 tabular-nums">{r.stock}</td><td className="px-5 py-3 text-[#5b6f69]">{r.loc}</td><td className={`px-5 py-3 text-xs ${s.cls}`}>{s[lang]}</td></tr>
            ); })}</tbody>
          </table>
        </div>
      </OsCard>
    </div>
  );
}
