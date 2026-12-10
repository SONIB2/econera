import { NextResponse, type NextRequest } from "next/server";
import { applicationOrigin, sessionDatabase } from "@/lib/supabase";
import { homeFor, welcomeFor } from "@/lib/account-role";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = applicationOrigin() ?? request.nextUrl.origin;
  const flow = request.nextUrl.searchParams.get("flow");
  const recovery = flow === "recovery";
  function finish(path: string) {
    const response = NextResponse.redirect(new URL(path, origin));
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  }
  const settings = await sessionDatabase();
  if (code && settings) {
    const { data, error } = await settings.auth.exchangeCodeForSession(code);
    if (!error) {
      const meta = data.user?.user_metadata;
      if (recovery) return finish("/fjalekalimi/ndrysho");
      if (meta?.account === "kompani") return finish(flow === "signup" ? "/biznes-os/mireseerdhe?verifikuar=1" : "/biznes-os/mireseerdhe");
      return finish(flow === "signup" ? "/llogaria/e-konfirmuar" : homeFor(meta));
    }
  }
  // A link opened a second time (or pre-opened by a mail scanner) fails, but the person may already be signed in:
  // take them to their workspace instead of an error.
  const user = settings ? (await settings.auth.getUser()).data.user : null;
  if (user && !recovery) return finish(welcomeFor(user.user_metadata));
  return finish("/hyr?status=link");
}
