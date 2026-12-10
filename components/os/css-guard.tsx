"use client";

import { useEffect } from "react";

/**
 * Coming from an older page keeps that page's global stylesheet in the document (serif headings, link colours).
 * If it is present, load Business OS once more as a fresh page so only its own styles apply.
 */
export function OsCssGuard() {
  useEffect(() => {
    const legacy = getComputedStyle(document.documentElement).getPropertyValue("--control-border").trim() !== "";
    if (!legacy) return;
    try {
      const key = "os-css-reload";
      const last = Number(sessionStorage.getItem(key) ?? 0);
      if (Date.now() - last < 10_000) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {}
    window.location.reload();
  }, []);
  return null;
}
