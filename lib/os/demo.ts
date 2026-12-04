/**
 * Illustrative data for demonstrating the Business OS to companies. Never stored in the database, never mixed with real
 * data, and every screen that shows it carries the "Të dhëna demo" label.
 */
export const DEMO_COOKIE = "econera_os_demo";

export const DEMO = {
  company: "Demo Construction shpk",
  kpis: [
    { sq: "SKU në inventar", en: "Inventory SKUs", value: "1,248,560", note: { sq: "12 magazina", en: "12 warehouses" } },
    { sq: "Vlera e inventarit", en: "Inventory value", value: "€8.42M", note: { sq: "Vlera totale e stokut", en: "Total stock value" } },
    { sq: "Klientë aktivë", en: "Active customers", value: "3,482", note: { sq: "148 të rinj këtë muaj", en: "148 new this month" } },
    { sq: "Shitjet mujore", en: "Monthly sales", value: "€428,600", note: { sq: "+12.4% nga muaji i kaluar", en: "+12.4% vs last month" } },
    { sq: "Oferta të hapura", en: "Open quotations", value: "286", note: { sq: "Në pritje të përgjigjes", en: "Awaiting response" } },
    { sq: "Stoku i tepërt", en: "Surplus stock", value: "€186,420", note: { sq: "Vlerë e mundshme rikuperimi", en: "Potential recovery value" } },
  ],
  sales: [["Kor", "Jul", 312], ["Gus", "Aug", 348], ["Sht", "Sep", 331], ["Tet", "Oct", 389], ["Nën", "Nov", 402], ["Dhj", "Dec", 428.6]] as [string, string, number][],
  activity: [
    { who: "#10482", sq: "Regjistrim i ri biznesi", en: "New business registration", status: { sq: "I ri", en: "New" } },
    { who: "#09821", sq: "Kërkoi një ofertë", en: "Requested a quotation", status: { sq: "Në pritje", en: "Pending" } },
    { who: "#07381", sq: "Porosia u konfirmua", en: "Order confirmed", status: { sq: "Konfirmuar", en: "Confirmed" } },
  ],
  insights: [
    { sq: ["Inventar joaktiv", "284 SKU pa lëvizje stoku së fundmi"], en: ["Inactive inventory", "284 SKUs without recent stock movements"] },
    { sq: ["Mundësi shitjeje", "18 përputhje të mundshme me kërkesat e blerësve"], en: ["Sales opportunities", "18 possible matches with buyer requests"] },
    { sq: ["Sinjale stoku", "32 produkte afër nivelit të rifurnizimit"], en: ["Stock alerts", "32 products approaching reorder level"] },
  ],
  warehouses: [["Magazina A", "Warehouse A", 78], ["Magazina B", "Warehouse B", 52], ["Magazina C", "Warehouse C", 91]] as [string, string, number][],
  inventory: [
    { name: "Panel lisi 18 mm", en: "Oak panel 18 mm", sku: "WD-000124", stock: "12,400", loc: "WH-A", status: "available" },
    { name: "Pllaka qeramike", en: "Ceramic tiles", sku: "TL-000328", stock: "8,250", loc: "WH-B", status: "available" },
    { name: "Profile çeliku", en: "Steel profiles", sku: "ST-004201", stock: "145", loc: "WH-A", status: "low" },
    { name: "Tulla balte", en: "Clay bricks", sku: "BR-002123", stock: "45,000", loc: "WH-C", status: "surplus" },
    { name: "Lesh mineral", en: "Mineral wool", sku: "IN-008262", stock: "0", loc: "WH-B", status: "out" },
  ],
  inventoryTotal: "1,248,560",
  customers: { total: "3,482", newThisMonth: "148", leads: "286" },
  customer: {
    name: "Demo Customer shpk", id: "#10482",
    stats: [["Blerje gjithsej", "Total purchases", "€24,800"], ["Porosi", "Orders", "18"], ["Oferta të hapura", "Open quotations", "3"], ["Detyrime të papaguara", "Outstanding balance", "€1,250"]] as [string, string, string][],
    timeline: [
      ["Klienti u regjistrua", "Customer registered", "Llogaria u krijua", "Account created"],
      ["U kërkua ofertë", "Quotation requested", "120 m² pllaka qeramike", "120 m² ceramic tiles"],
      ["Oferta u pranua", "Quotation accepted", "Mundësia u kthye në shitje", "Sales opportunity converted"],
      ["Porosia u përfundua", "Order completed", "Dorëzimi u regjistrua", "Delivery recorded"],
    ] as [string, string, string, string][],
  },
};

export const STOCK_STATUS = {
  available: { sq: "I disponueshëm", en: "Available", cls: "text-[#2f7a3a]" },
  low: { sq: "Stok i ulët", en: "Low stock", cls: "text-[#6b6a12]" },
  surplus: { sq: "Tepricë", en: "Surplus", cls: "text-[#6b6a12]" },
  out: { sq: "Pa stok", en: "Out of stock", cls: "text-[#4b5b56] font-semibold" },
} as const;
