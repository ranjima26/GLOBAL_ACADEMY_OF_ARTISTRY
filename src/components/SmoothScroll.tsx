"use client";

import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 701px) and (orientation: landscape), (min-width: 1101px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let restoreFrame = 0;
    let syncFrame = 0;
    let wheelRemainder = 0;
    let easeFrame = 0;
    let targetX = 0;
    let suppressSyncUntil = 0;
    const sectionIds = ["home", "courses", "artistry-sessions", "about", "mentors", "showcase", "testimonials", "contact"] as const;

    function navigationBehavior(immediate = false): ScrollBehavior {
      return immediate || reducedMotion.matches ? "instant" : "smooth";
    }

    function visit(target: HTMLElement, immediate: boolean) {
      const margin = parseFloat(getComputedStyle(target).scrollMarginInlineStart) || 0;
      window.scrollTo({
        left: window.scrollX + target.getBoundingClientRect().left - margin,
        behavior: navigationBehavior(immediate),
      });
    }

    function restoreFragment() {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(() => {
        const target = document.getElementById(window.location.hash.slice(1) || "home");
        if (!target) return;
        if (desktop.matches) visit(target, true);
        else target.scrollIntoView({ block: "start", behavior: "instant" });
      });
    }

    function navigate(event: MouseEvent) {
      if (!desktop.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const target = link && document.getElementById(link.hash.slice(1));
      if (!link || !target) return;
      event.preventDefault();
      stopGlide();
      suppressSyncUntil = performance.now() + 900;
      if (window.location.hash !== link.hash) history.pushState(null, "", link.hash);
      visit(target, false);
      const focusTarget = target.querySelector<HTMLElement>(":scope > button") ?? target;
      if (!focusTarget.hasAttribute("tabindex") && focusTarget === target) target.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
    }

    function wheel(event: WheelEvent) {
      if (document.documentElement.dataset.preloaderActive === "true") return;
      // The browser handles sideways gestures, including trackpad momentum and pinch zoom.
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const element = event.target instanceof Element ? event.target : null;
      if (element?.closest("dialog")) return;
      const panel = element?.closest<HTMLElement>(".gallery > section:not(#home)");
      if (panel && getComputedStyle(panel).overflowY !== "hidden" && panel.scrollHeight > panel.clientHeight &&
          (event.deltaY < 0 ? panel.scrollTop > 0 : panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1)) return;

      let delta = event.deltaY;
      if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) delta *= parseFloat(getComputedStyle(document.documentElement).fontSize);
      if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) delta *= window.innerWidth;
      event.preventDefault();

      if (reducedMotion.matches) {
        const pixels = delta + wheelRemainder;
        const step = Math.trunc(pixels);
        wheelRemainder = pixels - step;
        if (step) window.scrollBy({ left: step, behavior: "instant" });
        return;
      }

      // Eased scrolling: move a target and glide the page toward it each frame.
      if (!easeFrame) targetX = window.scrollX;
      const maxX = document.documentElement.scrollWidth - window.innerWidth;
      targetX = Math.max(0, Math.min(maxX, targetX + delta));
      if (!easeFrame) easeFrame = requestAnimationFrame(glide);
    }

    function glide() {
      const current = window.scrollX;
      const diff = targetX - current;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ left: targetX, behavior: "instant" });
        easeFrame = 0;
        return;
      }
      window.scrollTo({ left: current + diff * 0.12, behavior: "instant" });
      easeFrame = requestAnimationFrame(glide);
    }

    function stopGlide() {
      cancelAnimationFrame(easeFrame);
      easeFrame = 0;
    }

    function configure() {
      window.removeEventListener("wheel", wheel);
      stopGlide();
      wheelRemainder = 0;
      if (desktop.matches) window.addEventListener("wheel", wheel, { passive: false });
      if (window.location.hash) restoreFragment();
    }

    // Give a horizontal exhibition the same paging keys as a vertical document.
    const page = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.preloaderActive === "true") return;
      if (!desktop.matches || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest("button, a, summary, dialog, input, textarea, select, [contenteditable]")) return;
      const distances: Record<string, number> = {
        PageDown: 0.8, PageUp: -0.8, " ": event.shiftKey ? -0.8 : 0.8,
      };
      if (event.key in distances) {
        event.preventDefault();
        stopGlide();
        window.scrollBy({ left: distances[event.key] * window.innerWidth, behavior: navigationBehavior() });
      }
    };
    const syncHashToScroll = () => {
      cancelAnimationFrame(syncFrame);
      syncFrame = requestAnimationFrame(() => {
        if (
          document.documentElement.dataset.preloaderActive === "true" ||
          performance.now() < suppressSyncUntil
        ) {
          return;
        }

        let activeId: string = sectionIds[0];
        if (desktop.matches) {
          const probeX = window.innerWidth * 0.45;
          for (const id of sectionIds) {
            const el = document.getElementById(id);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            if (rect.left <= probeX && rect.right >= probeX) {
              activeId = id;
              break;
            }
            if (rect.left <= probeX) activeId = id;
          }
        } else {
          const probeY = window.innerHeight * 0.35;
          for (const id of sectionIds) {
            const el = document.getElementById(id);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            if (rect.top <= probeY && rect.bottom >= probeY) {
              activeId = id;
              break;
            }
            if (rect.top <= probeY) activeId = id;
          }
        }

        const nextHash = `#${activeId}`;
        if (window.location.hash !== nextHash) {
          history.replaceState(null, "", nextHash);
        }
      });
    };

    configure();
    desktop.addEventListener("change", configure);
    document.addEventListener("click", navigate);
    window.addEventListener("scroll", syncHashToScroll, { passive: true });
    window.addEventListener("hashchange", restoreFragment);
    window.addEventListener("keydown", page);
    return () => {
      cancelAnimationFrame(restoreFrame);
      cancelAnimationFrame(syncFrame);
      stopGlide();
      desktop.removeEventListener("change", configure);
      window.removeEventListener("wheel", wheel);
      document.removeEventListener("click", navigate);
      window.removeEventListener("scroll", syncHashToScroll);
      window.removeEventListener("hashchange", restoreFragment);
      window.removeEventListener("keydown", page);
    };
  }, []);

  return null;
}
