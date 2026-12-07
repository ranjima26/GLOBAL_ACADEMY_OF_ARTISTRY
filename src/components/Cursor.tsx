"use client";

import { useEffect, useRef } from "react";

export default function Cursor() {
  const bubble = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const label = bubble.current;
    if (!label) return;
    const hide = () => { label.hidden = true; };
    const move = (event: PointerEvent) => {
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null;
      if (event.pointerType !== "mouse" || !element?.dataset.cursor) return hide();
      label.textContent = element.dataset.cursor;
      label.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 16}px)`;
      label.hidden = false;
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return <span aria-hidden="true" hidden ref={bubble} className="course-cursor" />;
}
