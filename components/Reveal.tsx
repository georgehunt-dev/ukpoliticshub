"use client";

import { useEffect, useRef } from "react";

/**
 * Reveals its contents once they scroll into view.
 *
 * One observer per group rather than one per item: the children stagger
 * themselves with CSS transition delays, so a four-column strip costs a
 * single observer and no per-item state.
 *
 * The attribute is flipped on the node directly rather than held in state.
 * Nothing React renders depends on it, only CSS does, so a re-render would
 * buy nothing and the effect is doing what an effect is for: syncing the DOM
 * with an outside event.
 *
 * The hidden state is server-rendered, which means a reader with JavaScript
 * off would be left looking at nothing. The `<noscript>` block in the root
 * layout cancels the rule for them, and any browser without
 * IntersectionObserver is shown everything immediately.
 */
export default function Reveal({
  children,
  className,
  /** Fires slightly before the element is fully on screen. */
  margin = "0px 0px -12% 0px",
  /** The element to render, so a list can stagger its own items. */
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  margin?: string;
  as?: "div" | "header" | "ul" | "ol";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const show = () => {
      node.dataset.reveal = "in";
    };

    if (typeof IntersectionObserver === "undefined") {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      { rootMargin: margin }
    );
    observer.observe(node);

    /**
     * Show it anyway after a moment if it is on screen or already above it.
     *
     * The hidden start state means one missed callback is not a missing
     * animation, it is missing content, and there are ways to miss one. A page
     * restored from bfcache or opened at an anchor can land already scrolled
     * past a group, so the first callback reports "not intersecting" and no
     * further one ever comes because nothing moves. The whole of /mission sits
     * behind these.
     *
     * Only those groups are rescued. This used to show every group on the
     * page after the delay, which meant anything below the fold had quietly
     * appeared before the reader scrolled to it and the reveals never played.
     * A group still below the screen is left to the observer, which will see
     * it come in.
     */
    const failsafe = window.setTimeout(() => {
      if (node.getBoundingClientRect().top < window.innerHeight) {
        show();
        observer.disconnect();
      }
    }, 2500);

    return () => {
      window.clearTimeout(failsafe);
      observer.disconnect();
    };
  }, [margin]);

  return (
    <Tag ref={ref as never} data-reveal="out" className={className}>
      {children}
    </Tag>
  );
}
