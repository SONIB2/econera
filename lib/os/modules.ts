/** ECONERA Business OS navigation. Only modules that are built and tested are "active"; the rest show as planned. */
export type ModuleStatus = "active" | "demo" | "planned";
export type OsModule = { id: string; href: string; sq: string; en: string; icon: string; status: ModuleStatus };
export type OsGroup = { sq: string; en: string; modules: OsModule[] };

const P = (d: string) => d;
export const ICONS = {
  overview: P("M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z"),
  bell: P("M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2 2 0 0 0 4 0"),
  inventory: P("M4 3.5v17M20 3.5v17M4 12h16M4 20.5h16M7 7h4v5H7zM12.5 8.5h4V12h-4z"),
  products: P("M12 3 3.5 7.5 12 12l8.5-4.5zM3.5 7.5V17L12 21.5V12M20.5 7.5V17L12 21.5"),
  warehouse: P("M3 21V9l9-5 9 5v12M7 21v-7h10v7M7 17h10"),
  truck: P("M2.5 7h11v9.5h-11zM13.5 10h4l3 3.5v3h-7M6.5 19.3a1.8 1.8 0 1 0 0-.1M17 19.3a1.8 1.8 0 1 0 0-.1"),
  project: P("M3 17.5h18M5 17.5V15a7 7 0 0 1 14 0v2.5M10 8.3V6h4v2.3M4 20.5h16"),
  customers: P("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"),
  suppliers: P("m3 12 4-4 4 3 3-2 7 5-3 3-4-2-2 2-2-1zM3 12l3 3"),
  quote: P("M14 3.5H6.5A1.5 1.5 0 0 0 5 5v14a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5zM14 3.5v5h5M8.5 13h7M8.5 16.5h4"),
  cart: P("M3 4h2.5l2 11h10.5l2-8H6.5M9.5 20a1 1 0 1 0 0-.1M17 20a1 1 0 1 0 0-.1"),
  bag: P("M5 8h14l-1 12.5H6zM9 8V6.5a3 3 0 0 1 6 0V8"),
  store: P("M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-5h6v5"),
  chat: P("M4 5h16v11H8l-4 4zM8 9h8M8 12h5"),
  finance: P("M4 20.5h16M6.5 20.5v-4M11 20.5v-7M15.5 20.5v-5.5M20 20.5v-9M5 11l5-4.5 4 3 6-5.5"),
  invoice: P("M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"),
  analytics: P("M3.5 3.5v17h17M7 15l3.5-4 3 2.5 5.5-6.5"),
  tender: P("M13 20.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h8l4 4V11M8 11h5M8 14h3M16.5 18.8a2.8 2.8 0 1 0 0-.1M18.6 18.1l2 2"),
  docs: P("M3.5 6.5A1.5 1.5 0 0 1 5 5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"),
  team: P("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M17 11v6M14 14h6"),
  shield: P("M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6zM8.5 12l2.5 2.5L16 9.5"),
  plug: P("M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"),
  settings: P("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"),
} as const;

const m = (id: string, path: string, sq: string, en: string, icon: keyof typeof ICONS, status: ModuleStatus): OsModule => ({ id, href: `/biznes-os${path}`, sq, en, icon, status });

/** "demo": built as a demonstration screen (labelled "Të dhëna demo") until the real module ships. */
export const OS_GROUPS: OsGroup[] = [
  { sq: "Të përgjithshme", en: "General", modules: [
    m("overview", "", "Përmbledhje", "Overview", "overview", "active"),
    m("notifications", "/njoftimet", "Njoftimet", "Notifications", "bell", "active"),
  ] },
  { sq: "Operacionet", en: "Operations", modules: [
    m("inventory", "/inventari", "Inventari", "Inventory", "inventory", "demo"),
    m("products", "/produktet", "Produktet", "Products", "products", "planned"),
    m("warehouses", "/magazinat", "Magazinat", "Warehouses", "warehouse", "planned"),
    m("logistics", "/logjistika", "Logjistika", "Logistics", "truck", "planned"),
    m("projects", "/projektet", "Projektet", "Projects", "project", "planned"),
  ] },
  { sq: "Tregtare", en: "Commercial", modules: [
    m("customers", "/klientet", "Klientët", "Customers", "customers", "demo"),
    m("suppliers", "/furnitoret", "Furnitorët", "Suppliers", "suppliers", "planned"),
    m("quotations", "/ofertat", "Kërkesat për ofertë", "Quotations", "quote", "active"),
    m("orders", "/porosite", "Shitjet dhe porositë", "Sales & Orders", "cart", "planned"),
    m("purchases", "/blerjet", "Blerjet", "Purchases", "bag", "planned"),
    m("marketplace", "/listimet", "Tregu (listimet)", "Marketplace", "store", "active"),
    m("messages", "/mesazhet", "Mesazhet", "Messages", "chat", "planned"),
  ] },
  { sq: "Biznesi", en: "Business", modules: [
    m("finance", "/financat", "Financat", "Finance", "finance", "planned"),
    m("invoices", "/faturat", "Faturat", "Invoices", "invoice", "planned"),
    m("analytics", "/analitika", "Analitika", "Analytics", "analytics", "planned"),
    m("tenders", "/tenderat", "Tenderat", "Tenders", "tender", "planned"),
    m("documents", "/dokumentet", "Dokumentet", "Documents", "docs", "planned"),
  ] },
  { sq: "Administrimi", en: "Administration", modules: [
    m("team", "/ekipi", "Ekipi", "Team", "team", "active"),
    m("verification", "/verifikimi", "Verifikimi", "Verification", "shield", "active"),
    m("integrations", "/integrimet", "Integrimet", "Integrations", "plug", "planned"),
    m("settings", "/cilesimet", "Kompania dhe plani", "Company & plan", "settings", "active"),
  ] },
];

export const ALL_MODULES = OS_GROUPS.flatMap((g) => g.modules);
export const moduleBySlug = (slug: string) => ALL_MODULES.find((x) => x.href === `/biznes-os/${slug}`);
