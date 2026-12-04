// Writes the Supabase Auth templates and their previews: npx tsx scripts/email/build-auth-templates.ts
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { supabaseTemplates } from "../../lib/email/auth-templates";

const out = "docs/email-templates";
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/preview`, { recursive: true });
const all = supabaseTemplates();
for (const [key, t] of Object.entries(all)) {
  writeFileSync(`${out}/${key}.html`, t.html);
  for (const lang of ["sq", "en"] as const) {
    const sample = t.preview[lang]
      .replaceAll("{{ .ConfirmationURL }}", "https://www.econera.al/autentikim?flow=signup")
      .replaceAll("{{ .Token }}", "482 913").replaceAll("{{ .Email }}", "emri@kompania.al").replaceAll("{{ .NewEmail }}", "i-ri@kompania.al")
      .replaceAll("https://www.econera.al/brand/email-logo.png", "../../../public/brand/email-logo.png");
    writeFileSync(`${out}/preview/${key}.${lang}.html`, sample);
  }
}
writeFileSync(`${out}/templates.json`, JSON.stringify(Object.fromEntries(Object.entries(all).map(([k, t]) => [k, { subject: t.subject, html: t.html }])), null, 1));
console.log(Object.keys(all).join(", "));
