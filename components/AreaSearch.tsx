"use client";

import { AREA_SEAT_EVENT } from "@/components/AreaPanel";
import SeatSearch from "@/components/SeatSearch";

/**
 * The search on the Your area photograph. A seat found here fills in the page
 * below (components/AreaPanel.tsx) rather than leaving it, and the panel's
 * "Open your seat" goes on to the seat's own page.
 */
export default function AreaSearch() {
  return (
    <SeatSearch
      autoFocus
      onPhoto
      locate
      onPick={(seat) => window.dispatchEvent(new CustomEvent(AREA_SEAT_EVENT, { detail: seat }))}
    />
  );
}
