/**
 * Supabase Auth email templates in the ECONERA design. Each template holds both languages and picks one with
 * Supabase's Go templating, from the `lang` saved in the user's metadata at sign-up (Albanian when missing).
 * Links carry Supabase's one-time token hash to our own /autentikim route, which verifies it on the server. Unlike the
 * default PKCE link this works in any browser or mail app, not only the one where the request was made.
 */
import { renderEmail, type EmailLang, type EmailSpec } from "./design";

const link = (flow: string, type: string) => `{{ .SiteURL }}/autentikim?flow=${flow}&token_hash={{ .TokenHash }}&type=${type}`;
type Pair = (lang: EmailLang) => { subject: string; spec: EmailSpec };
const L = (lang: EmailLang) => (sq: string, en: string) => (lang === "en" ? en : sq);

const TEMPLATES: Record<string, Pair> = {
  "confirm-sign-up": (lang) => {
    const t = L(lang);
    return {
      subject: t("Mirë se vini në ECONERA — Konfirmoni email-in", "Welcome to ECONERA — Confirm your email"),
      spec: {
        lang, icon: "mail",
        preheader: t("Konfirmoni email-in për të aktivizuar llogarinë ECONERA.", "Confirm your email to activate your ECONERA account."),
        title: t("Mirë se vini në ECONERA.", "Welcome to ECONERA."),
        subtitle: t("Një mënyrë më e zgjuar për të ndërtuar nis këtu.", "A smarter way to build starts here."),
        paragraphs: [
          t("Faleminderit që iu bashkuat ECONERA-s.", "Thank you for joining ECONERA."),
          t("Konfirmoni adresën e email-it për të aktivizuar llogarinë dhe për të nisur një ekosistem ndërtimi më të zgjuar dhe më qarkullues.", "Please confirm your email address to activate your account and start exploring a smarter, more circular construction ecosystem."),
        ],
        cta: { label: t("Konfirmo email-in", "Confirm my email"), href: link("signup", "email") }, fallbackLink: true,
        note: t("Nëse nuk keni krijuar llogari në ECONERA, mund ta injoroni këtë email.", "If you did not create an ECONERA account, you can safely ignore this email."),
      },
    };
  },
  "reset-password": (lang) => {
    const t = L(lang);
    return {
      subject: t("Rivendosni fjalëkalimin e ECONERA-s", "Reset your ECONERA password"),
      spec: {
        lang, icon: "key",
        preheader: t("Lidhja për fjalëkalimin e ri skadon pas pak kohe.", "Your password link expires soon."),
        title: t("Rivendosni fjalëkalimin.", "Reset your password."),
        paragraphs: [t("Morëm një kërkesë për fjalëkalim të ri për llogarinë tuaj. Lidhja skadon pas pak kohe dhe përdoret vetëm një herë.", "We received a request for a new password for your account. The link expires soon and can be used only once.")],
        cta: { label: t("Vendos fjalëkalim të ri", "Set a new password"), href: link("recovery", "recovery") }, fallbackLink: true,
        note: t("Nëse nuk e kërkuat ju, injorojeni këtë email; fjalëkalimi aktual mbetet i pandryshuar.", "If you didn't ask for this, ignore this email; your current password stays the same."),
      },
    };
  },
  "magic-link-or-otp": (lang) => {
    const t = L(lang);
    return {
      subject: t("Hyrja juaj në ECONERA", "Your ECONERA sign-in link"),
      spec: {
        lang, icon: "key",
        preheader: t("Lidhja dhe kodi i hyrjes në ECONERA.", "Your ECONERA sign-in link and code."),
        title: t("Hyni në ECONERA.", "Sign in to ECONERA."),
        paragraphs: [t("Përdorni butonin ose këtë kod: <strong style=\"font-size:20px;letter-spacing:0.2em;color:#0c2f2b;\">{{ .Token }}</strong>", "Use the button or this code: <strong style=\"font-size:20px;letter-spacing:0.2em;color:#0c2f2b;\">{{ .Token }}</strong>")],
        cta: { label: t("Hyr", "Sign in"), href: link("login", "magiclink") },
        note: t("Lidhja skadon pas pak kohe dhe përdoret vetëm një herë.", "The link expires soon and works only once."),
      },
    };
  },
  "change-email-address": (lang) => {
    const t = L(lang);
    return {
      subject: t("Konfirmoni email-in e ri — ECONERA", "Confirm your new email — ECONERA"),
      spec: {
        lang, icon: "mail",
        preheader: t("Konfirmoni ndryshimin e email-it.", "Confirm your email change."),
        title: t("Konfirmoni email-in e ri.", "Confirm your new email."),
        paragraphs: [t("Kërkuat të ndryshoni email-in e llogarisë.", "You asked to change your account email.")],
        details: [[t("Email-i aktual", "Current email"), "{{ .Email }}"], [t("Email-i i ri", "New email"), "{{ .NewEmail }}"]],
        cta: { label: t("Konfirmo ndryshimin", "Confirm the change"), href: link("email-change", "email_change") }, fallbackLink: true,
      },
    };
  },
  "invite-user": (lang) => {
    const t = L(lang);
    return {
      subject: t("Jeni ftuar në ECONERA", "You're invited to ECONERA"),
      spec: {
        lang, icon: "users",
        preheader: t("Pranoni ftesën dhe krijoni llogarinë.", "Accept the invitation and create your account."),
        title: t("Jeni ftuar në ECONERA.", "You're invited to ECONERA."),
        paragraphs: [t("Pranoni ftesën për të krijuar llogarinë dhe për t'u bashkuar me ekipin tuaj në ECONERA.", "Accept the invitation to create your account and join your team on ECONERA.")],
        cta: { label: t("Prano ftesën", "Accept invitation"), href: link("invite", "invite") }, fallbackLink: true,
      },
    };
  },
  reauthentication: (lang) => {
    const t = L(lang);
    return {
      subject: t("Kodi i konfirmimit — ECONERA", "Your confirmation code — ECONERA"),
      spec: {
        lang, icon: "shield",
        preheader: t("Kodi për të konfirmuar veprimin.", "Your code to confirm the action."),
        title: t("Konfirmoni që jeni ju.", "Confirm it's you."),
        paragraphs: [t("Vendosni këtë kod në ECONERA për të vazhduar:", "Enter this code in ECONERA to continue:"), "<strong style=\"font-size:28px;letter-spacing:0.25em;color:#0c2f2b;\">{{ .Token }}</strong>"],
        note: t("Nëse nuk po kryeni një veprim në ECONERA, ndryshoni fjalëkalimin dhe na kontaktoni.", "If you're not doing anything in ECONERA right now, change your password and contact us."),
      },
    };
  },
};

/** Both languages in one Supabase template: `{{ if eq (printf "%v" .Data.lang) "en" }}…{{ else }}…{{ end }}`. */
export function supabaseTemplates() {
  return Object.fromEntries(Object.entries(TEMPLATES).map(([key, make]) => {
    const sq = make("sq"), en = make("en");
    return [key, {
      subject: `{{ if eq (printf "%v" .Data.lang) "en" }}${en.subject}{{ else }}${sq.subject}{{ end }}`,
      html: `{{ if eq (printf "%v" .Data.lang) "en" }}${renderEmail(en.spec)}{{ else }}${renderEmail(sq.spec)}{{ end }}`,
      preview: { sq: renderEmail(sq.spec), en: renderEmail(en.spec), subject: { sq: sq.subject, en: en.subject } },
    }];
  }));
}
