"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Asking from anywhere on the site opens the chat at /ask with the question
 * already asked.
 *
 * The question is handed over in the browser's session storage, not in the
 * address. A question can hold a postcode, and the chat looks postcodes up in
 * the browser so they never reach this site's server: a postcode in the URL
 * would arrive in the request for the page.
 */
export const PENDING_QUESTION = "ukph-ask-pending";
export const ASK_EVENT = "ukph:ask";

export function useStartAsk() {
  const router = useRouter();
  const pathname = usePathname();
  return useCallback(
    (question?: string) => {
      const q = question?.trim() ?? "";
      if (pathname === "/ask") {
        window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { question: q } }));
        return;
      }
      try {
        if (q) sessionStorage.setItem(PENDING_QUESTION, q);
      } catch {
        /* Storage blocked: the chat still opens, empty. */
      }
      router.push("/ask");
    },
    [router, pathname]
  );
}
