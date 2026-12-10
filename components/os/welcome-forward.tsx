"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Opens the dashboard after a short pause; the link underneath works at once without JavaScript. */
export function WelcomeForward({ to, ms = 1800 }: { to: string; ms?: number }) {
  const router = useRouter();
  useEffect(() => {
    router.prefetch(to);
    // A full page load, so the workspace starts with only its own styles.
    const id = window.setTimeout(() => window.location.replace(to), ms);
    return () => window.clearTimeout(id);
  }, [router, to, ms]);
  return null;
}
