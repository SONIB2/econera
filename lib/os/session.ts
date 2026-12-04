import "server-only";
import { cookies } from "next/headers";
import { loadCompany } from "@/lib/company";
import { DEMO_COOKIE } from "@/lib/os/demo";

export async function osContext() {
  const [c, jar] = await Promise.all([loadCompany(), cookies()]);
  return { ...c, demo: jar.get(DEMO_COOKIE)?.value === "1" };
}
