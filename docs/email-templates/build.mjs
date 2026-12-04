// ECONERA branded Supabase Auth email templates (Albanian first, English second). Run: node build.mjs
import { writeFileSync } from "node:fs";
const shell = (body) => `<!doctype html>
<html lang="sq"><body style="margin:0;padding:0;background:#eef3f1;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f1;padding:32px 12px;font-family:Inter,Segoe UI,Arial,sans-serif;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #dbe5e1;">
<tr><td style="background:#04211d;padding:24px 32px;"><span style="font-size:22px;font-weight:700;letter-spacing:0.06em;color:#ffffff;">ECONERA</span><span style="display:inline-block;width:8px;height:8px;border-radius:4px;background:#c8f169;margin-left:8px;"></span></td></tr>
${body}
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e4ece9;font-size:12px;line-height:1.6;color:#5b6f69;">
ECONERA · Tiranë, Shqipëri · <a href="https://www.econera.al" style="color:#0f4a43;">www.econera.al</a><br>
Nëse nuk e keni kërkuar këtë email, mund ta injoroni. · If you didn't request this email, you can ignore it.
</td></tr>
</table></td></tr></table></body></html>`;
const button = (href, label) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 8px;"><tr><td style="background:#0f4a43;border-radius:999px;"><a href="${href}" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${label}</a></td></tr></table>`;
const section = (title, text, extra = "") => `<tr><td style="padding:28px 32px 8px;color:#0c2f2b;"><h1 style="margin:0 0 10px;font-size:22px;line-height:1.25;">${title}</h1><p style="margin:0;font-size:15px;line-height:1.6;color:#3d524c;">${text}</p>${extra}</td></tr>`;
const en = (title, text, extra = "") => `<tr><td style="padding:8px 32px 24px;"><div style="border-top:1px solid #e4ece9;padding-top:16px;color:#3d524c;font-size:14px;line-height:1.6;"><strong style="color:#0c2f2b;">${title}</strong><br>${text}${extra}</div></td></tr>`;
const link = (href) => `<p style="margin:8px 0 0;font-size:12px;color:#5b6f69;word-break:break-all;">Nëse butoni nuk hapet, kopjoni këtë lidhje: <a href="${href}" style="color:#0f4a43;">${href}</a></p>`;
const code = (token) => `<p style="margin:18px 0 6px;font-size:28px;font-weight:700;letter-spacing:0.25em;color:#0c2f2b;">${token}</p>`;
const U = "{{ .ConfirmationURL }}";

const T = {
  "confirm-sign-up": ["Konfirmoni email-in tuaj · Confirm your email | ECONERA", shell(
    section("Mirë se vini në ECONERA", "Konfirmoni adresën e email-it për të aktivizuar llogarinë tuaj.", button(U, "Konfirmo email-in") + link(U)) +
    en("Welcome to ECONERA", `Confirm your email address to activate your account. <a href="${U}" style="color:#0f4a43;">Confirm email</a>`))],
  "invite-user": ["Ftesë në ECONERA · You're invited | ECONERA", shell(
    section("Jeni ftuar në ECONERA", "Pranoni ftesën për të krijuar llogarinë dhe për t'u bashkuar me ekipin.", button(U, "Prano ftesën") + link(U)) +
    en("You're invited to ECONERA", `Accept the invitation to create your account and join the team. <a href="${U}" style="color:#0f4a43;">Accept invitation</a>`))],
  "magic-link": ["Hyrja juaj në ECONERA · Your sign-in link | ECONERA", shell(
    section("Hyni në ECONERA", "Përdorni butonin ose kodin më poshtë. Lidhja skadon pas pak kohe dhe përdoret një herë.", button(U, "Hyr") + code("{{ .Token }}")) +
    en("Sign in to ECONERA", `Use the button or the code above. The link expires soon and works once. <a href="${U}" style="color:#0f4a43;">Sign in</a>`))],
  "change-email": ["Konfirmoni email-in e ri · Confirm your new email | ECONERA", shell(
    section("Konfirmoni email-in e ri", "Konfirmoni ndryshimin nga {{ .Email }} në {{ .NewEmail }}.", button(U, "Konfirmo ndryshimin") + link(U)) +
    en("Confirm your new email", `Confirm the change from {{ .Email }} to {{ .NewEmail }}. <a href="${U}" style="color:#0f4a43;">Confirm change</a>`))],
  "reset-password": ["Rivendosni fjalëkalimin · Reset your password | ECONERA", shell(
    section("Rivendosni fjalëkalimin", "Keni kërkuar një fjalëkalim të ri për llogarinë ECONERA. Lidhja skadon pas pak kohe.", button(U, "Vendos fjalëkalim të ri") + link(U)) +
    en("Reset your password", `You asked for a new password for your ECONERA account. The link expires soon. <a href="${U}" style="color:#0f4a43;">Set a new password</a>`))],
  reauthentication: ["Kodi i konfirmimit · Confirmation code | ECONERA", shell(
    section("Konfirmoni identitetin", "Përdorni këtë kod për të konfirmuar veprimin në ECONERA.", code("{{ .Token }}")) +
    en("Confirm it's you", "Use the code above to confirm the action in ECONERA."))],
};
for (const [k, [subject, html]] of Object.entries(T)) writeFileSync(`${k}.html`, html);
writeFileSync("templates.json", JSON.stringify(Object.fromEntries(Object.entries(T).map(([k, [s, h]]) => [k, { subject: s, html: h }]))));
console.log(Object.keys(T).join(", "));
