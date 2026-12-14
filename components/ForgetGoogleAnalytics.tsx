"use client";

import { useEffect } from "react";

/**
 * Google Analytics came off the site on 14 December 2026, and the cookie box
 * with it. Anyone who had accepted still carries its cookies, which last up to
 * two years, so this deletes them and the stored choice on their next visit.
 * It writes nothing. Safe to remove after December 2028.
 */
export default function ForgetGoogleAnalytics() {
  useEffect(() => {
    try {
      if (window.localStorage.getItem("ukph-consent") === null) return;
      for (const pair of document.cookie.split("; ")) {
        const name = pair.split("=")[0];
        if (!/^_ga(_|$)/.test(name)) continue;
        for (const domain of ["", `; domain=.${window.location.hostname}`]) {
          document.cookie = `${name}=; path=/; max-age=0${domain}`;
        }
      }
      window.localStorage.removeItem("ukph-consent");
    } catch {
      // Storage blocked: then no choice was ever stored either.
    }
  }, []);
  return null;
}
