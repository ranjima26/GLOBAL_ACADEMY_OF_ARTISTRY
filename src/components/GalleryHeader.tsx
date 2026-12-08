"use client";

import { useEffect, useRef } from "react";

export default function GalleryHeader() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  useEffect(() => {
    const entrance = document.getElementById("home");
    const coursesTitle = document.getElementById("courses-title");
    const panel = menu.current;
    const element = header.current;
    const toggleEl = toggle.current;
    if (!entrance || !panel || !element || !toggleEl) return;

    let atEntrance = true;
    let clashFrame = 0;
    const sync = () => {
      element.dataset.entrance = String(atEntrance);
    };
    const checkHeadingClash = () => {
      cancelAnimationFrame(clashFrame);
      clashFrame = requestAnimationFrame(() => {
        if (!coursesTitle || panel.open) {
          element.dataset.clash = "false";
          return;
        }
        const range = document.createRange();
        range.selectNodeContents(coursesTitle);
        const hRect = range.getBoundingClientRect();
        const tRect = toggleEl.getBoundingClientRect();
        const pad = 12;
        const overlaps =
          hRect.right > tRect.left - pad &&
          hRect.left < tRect.right + pad &&
          hRect.bottom > tRect.top - pad &&
          hRect.top < tRect.bottom + pad;
        element.dataset.clash = String(overlaps);
      });
    };
    const collapsible = () => true;
    const observer = new IntersectionObserver(([entry]) => {
      atEntrance = entry.intersectionRatio > 0.93;
      sync();
    }, { threshold: [0, 0.93, 1] });

    const closeOnOutside = (event: PointerEvent) => {
      if (collapsible() && !element.contains(event.target as Node)) panel.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && panel.open && collapsible()) {
        panel.open = false;
        toggle.current?.focus();
      }
    };
    const closeOnNavigate = (event: MouseEvent) => {
      if (collapsible() && (event.target as Element).closest("a")) panel.open = false;
    };
    // Open on hover for mouse users; touch devices keep tap-to-open.
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    let closeTimer = 0;
    let openedByHover = false;
    const hoverOpen = () => {
      if (!canHover.matches) return;
      window.clearTimeout(closeTimer);
      if (!panel.open) {
        panel.open = true;
        openedByHover = true;
      }
    };
    const hoverClose = () => {
      if (!canHover.matches) return;
      window.clearTimeout(closeTimer);
      // Short grace period so moving between the icon and the links doesn't flicker.
      closeTimer = window.setTimeout(() => {
        if (!panel.contains(document.activeElement) || document.activeElement === toggleEl) {
          panel.open = false;
          openedByHover = false;
        }
      }, 250);
    };
    // The first click on a hover-opened menu would otherwise toggle it straight back closed.
    const keepHoverOpen = (event: MouseEvent) => {
      if (canHover.matches && panel.open && openedByHover) {
        event.preventDefault();
        openedByHover = false;
      }
    };
    panel.addEventListener("pointerenter", hoverOpen);
    panel.addEventListener("pointerleave", hoverClose);
    toggleEl.addEventListener("click", keepHoverOpen);

    sync();
    checkHeadingClash();
    observer.observe(entrance);
    window.addEventListener("scroll", checkHeadingClash, { passive: true });
    window.addEventListener("resize", checkHeadingClash, { passive: true });
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    element.addEventListener("click", closeOnNavigate);
    return () => {
      cancelAnimationFrame(clashFrame);
      window.clearTimeout(closeTimer);
      panel.removeEventListener("pointerenter", hoverOpen);
      panel.removeEventListener("pointerleave", hoverClose);
      toggleEl.removeEventListener("click", keepHoverOpen);
      observer.disconnect();
      window.removeEventListener("scroll", checkHeadingClash);
      window.removeEventListener("resize", checkHeadingClash);
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
      element.removeEventListener("click", closeOnNavigate);
    };
  }, []);

  return (
    <header ref={header} className="gallery-header" data-entrance="true">
      <a className="home-mark" href="#home" aria-label="Return to the gallery entrance" />
      <details className="gallery-menu" ref={menu}>
        <summary ref={toggle} aria-label="Toggle navigation menu">
          <span className="hamburger-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </summary>
        <nav aria-label="Explore the academy">
          <div className="menu-group">
            <a className="menu-link" href="#courses">Courses<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#artistry-sessions">Artistry Sessions<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#about">About the academy<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#mentors">Meet the mentors<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#showcase">Student Showcase<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#testimonials">Testimonials<span className="direction-arrow" aria-hidden="true" /></a>
          </div>
          <div className="menu-group">
            <a className="menu-link" href="#contact">Contact
              <svg className="mail-mark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                <rect x="2.5" y="5" width="19" height="14" rx="1.6" /><path d="m3.5 6 8.5 7 8.5-7" />
              </svg>
            </a>
          </div>
        </nav>
      </details>
    </header>
  );
}
