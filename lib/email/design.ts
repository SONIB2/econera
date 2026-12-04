/**
 * ECONERA transactional email design system: one layout for every email (Supabase Auth templates and app emails).
 * Email-safe HTML: tables, inline CSS, no web fonts required, max width 600px, works in Gmail, Outlook and Apple Mail.
 * Never put tokens or private documents in here: links point to authenticated pages of www.econera.al.
 */

export const BRAND = {
  site: "https://www.econera.al",
  logo: "https://www.econera.al/brand/email-logo.png",
  header: "#062321",
  lime: "#C8F36D",
  ink: "#0c2f2b",
  text: "#3d524c",
  muted: "#6a7d77",
  line: "#e4ece9",
  page: "#f2f6f4",
  button: "#0f4a43",
};

export type EmailLang = "sq" | "en";
export type Tone = "info" | "pending" | "ok" | "warn" | "err";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Values that are Supabase template variables ({{ .X }}) pass through untouched. */
const val = (s: string) => (/^\{\{.*\}\}$/.test(s.trim()) ? s : esc(s));

const STATUS_COLORS: Record<Tone, [string, string]> = {
  info: ["#e8f1ee", "#0f4a43"],
  pending: ["#f6f0e1", "#7a5a12"],
  ok: ["#e9f6d6", "#2f5a0c"],
  warn: ["#fbf0e0", "#7a4a0f"],
  err: ["#f3e7e5", "#7a2a1d"],
};

/** Simple line icons drawn as an emoji-free circle badge (images are often blocked, so it is text-only). */
const ICON: Record<string, string> = { mail: "&#9993;", check: "&#10003;", clock: "&#9719;", shield: "&#10004;", info: "i", key: "&#9919;", users: "&#9673;" };

export type EmailSpec = {
  lang: EmailLang;
  preheader: string;
  icon?: keyof typeof ICON;
  status?: { label: string; tone: Tone };
  reference?: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  /** Label → value rows ("Company", "Submitted on" …). */
  details?: [string, string][];
  /** Steps with a done flag (✓) or not. */
  steps?: [string, boolean][];
  cta?: { label: string; href: string };
  ctaLime?: boolean;
  fallbackLink?: boolean;
  note?: string;
  signoff?: string;
  /** App emails pass the current year; Supabase templates (no date functions) show "© ECONERA". */
  year?: string;
};

export function renderEmail(s: EmailSpec) {
  const t = (sq: string, en: string) => (s.lang === "en" ? en : sq);
  const [bg, fg] = s.status ? STATUS_COLORS[s.status.tone] : ["", ""];
  const p = (html: string, extra = "") => `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${BRAND.text};${extra}">${html}</p>`;
  const rows = (s.details ?? []).map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid ${BRAND.line};font-size:13px;color:${BRAND.muted};">${esc(k)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid ${BRAND.line};font-size:13px;font-weight:600;color:${BRAND.ink};">${val(v)}</td></tr>`).join("");
  const steps = (s.steps ?? []).map(([label, done]) => `<tr><td width="26" valign="top" style="padding:6px 0;font-size:14px;color:${done ? "#2f7a3a" : BRAND.muted};">${done ? "&#10003;" : "&#9675;"}</td><td style="padding:6px 0;font-size:14px;color:${done ? BRAND.ink : BRAND.muted};">${esc(label)}</td></tr>`).join("");
  const button = s.cta ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 6px;"><tr><td align="center" style="border-radius:12px;background:${s.ctaLime ? BRAND.lime : BRAND.button};">
<a href="${s.cta.href}" style="display:block;padding:15px 24px;font-size:15px;font-weight:700;color:${s.ctaLime ? BRAND.header : "#ffffff"};text-decoration:none;border-radius:12px;">${esc(s.cta.label)} &rarr;</a></td></tr></table>` : "";
  const fallback = s.cta && s.fallbackLink ? `<p style="margin:6px 0 0;font-size:12px;line-height:1.5;color:${BRAND.muted};word-break:break-all;">${t("Nëse butoni nuk funksionon, hapni këtë lidhje:", "If the button doesn't work, open this link:")} <a href="${s.cta.href}" style="color:${BRAND.button};">${s.cta.href}</a></p>` : "";

  return `<!doctype html>
<html lang="${s.lang}" xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(s.title)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(s.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.page};"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:'Segoe UI',Inter,Helvetica,Arial,sans-serif;">
<tr><td align="center" style="background:${BRAND.header};padding:26px 24px 22px;border-bottom:3px solid ${BRAND.lime};">
<a href="${BRAND.site}" style="text-decoration:none;"><img src="${BRAND.logo}" width="170" height="23" alt="ECONERA" style="display:block;border:0;width:170px;height:auto;color:#ffffff;font-size:20px;font-weight:700;"></a>
<div style="margin-top:10px;font-size:10px;letter-spacing:0.32em;color:${BRAND.lime};">CONSTRUCTION INTELLIGENCE</div></td></tr>
<tr><td style="padding:30px 36px 8px;">
${s.status || s.reference ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;"><tr><td>${s.status ? `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${bg};color:${fg};font-size:12px;font-weight:600;">${esc(s.status.label)}</span>` : ""}</td><td align="right" style="font-size:12px;color:${BRAND.muted};">${s.reference ? `REF: ${val(s.reference)}` : ""}</td></tr></table>` : ""}
${s.icon ? `<div style="text-align:center;margin:4px 0 14px;"><span style="display:inline-block;width:56px;height:56px;line-height:56px;border-radius:28px;background:#eaf3e4;color:${BRAND.button};font-size:24px;text-align:center;">${ICON[s.icon]}</span></div>` : ""}
<h1 style="margin:0;text-align:${s.icon ? "center" : "left"};font-size:24px;line-height:1.25;color:${BRAND.ink};">${esc(s.title)}</h1>
${s.subtitle ? `<p style="margin:8px 0 0;text-align:${s.icon ? "center" : "left"};font-size:14px;color:${BRAND.muted};">${esc(s.subtitle)}</p>` : ""}
<div style="height:1px;background:${BRAND.line};margin:22px 0;"></div>
${s.paragraphs.map((x) => p(x)).join("\n")}
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 8px;border-top:1px solid ${BRAND.line};">${rows}</table>` : ""}
${steps ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 8px;padding:10px 14px;background:${BRAND.page};border-radius:12px;">${steps}</table>` : ""}
${button}${fallback}
${s.note ? `<p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:${BRAND.muted};">${s.note}</p>` : ""}
<div style="height:1px;background:${BRAND.line};margin:24px 0 18px;"></div>
<p style="margin:0 0 26px;font-size:14px;line-height:1.6;color:${BRAND.text};">${s.signoff ?? t("Me respekt,", "Best regards,")}<br><strong style="color:${BRAND.ink};">${t("Ekipi ECONERA", "The ECONERA Team")}</strong></p>
</td></tr>
<tr><td align="center" style="background:${BRAND.page};padding:22px 24px 26px;font-size:12px;line-height:1.7;color:${BRAND.muted};">
<div style="font-size:13px;font-weight:600;color:${BRAND.button};">${t("E ardhmja ndërtohet ndryshe.", "The future is built differently.")}</div>
<a href="${BRAND.site}" style="color:${BRAND.button};text-decoration:none;">www.econera.al</a><br>
<a href="${BRAND.site}/privatesia" style="color:${BRAND.muted};">${t("Privatësia", "Privacy Policy")}</a> &middot; <a href="${BRAND.site}/mbrojtja" style="color:${BRAND.muted};">${t("Qendra e ndihmës", "Help Center")}</a> &middot; <a href="${BRAND.site}/kontakt" style="color:${BRAND.muted};">${t("Kontakt", "Contact")}</a><br>
&copy; ${s.year ? `${s.year} ` : ""}ECONERA. ${t("Të gjitha të drejtat e rezervuara.", "All rights reserved.")}
</td></tr></table></td></tr></table></body></html>`;
}
