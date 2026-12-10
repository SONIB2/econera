export type AccountRole = "furnitor" | "bleres";

/** Where each account type lands after signing in: suppliers manage stock, buyers search the market. */
export function homeFor(metadata: Record<string, unknown> | undefined) {
  if (metadata?.account === "kompani") return "/biznes-os";
  return metadata?.role === "bleres" ? "/treg" : "/paneli";
}

/** Right after signing in: companies see a short welcome screen that opens their Business OS. */
export function welcomeFor(metadata: Record<string, unknown> | undefined) {
  return metadata?.account === "kompani" ? "/biznes-os/mireseerdhe" : homeFor(metadata);
}

export const ROLES: { id: AccountRole; title: string; text: string }[] = [
  { id: "bleres", title: "Jam blerës", text: "Kontraktor, firmë ose individ. Kërkoj materiale. Falas." },
  { id: "furnitor", title: "Jam furnitor", text: "Depo, prodhues ose kompani ndërtimi me stok të tepërt." },
];
