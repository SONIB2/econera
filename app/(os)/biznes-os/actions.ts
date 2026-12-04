"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE } from "@/lib/os/demo";

/** Turns the labelled demonstration data on or off for this browser only. Nothing is written to the database. */
export async function toggleDemo(form: FormData) {
  const jar = await cookies();
  if (jar.get(DEMO_COOKIE)?.value === "1") jar.delete(DEMO_COOKIE);
  else jar.set(DEMO_COOKIE, "1", { path: "/biznes-os", httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 8 });
  const back = String(form.get("back") ?? "/biznes-os");
  redirect(back.startsWith("/biznes-os") ? back : "/biznes-os");
}
