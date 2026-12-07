"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Painter.module.css";

// Colours of the strokes the painter adds, one per hovered course card.
const palette = ["#f48332", "#468ee3", "#60be54", "#ffcf36", "#e2557b", "#181817"];
const strokes = [
  "M210 200q20-14 40-2t30-6",
  "M206 230q25 10 48-4",
  "M220 255q14-22 34-18t22 10",
  "M214 186l10 60",
  "M240 190q18 30 4 70",
  "M208 262q30-6 70 0",
];

export default function Painter() {
  const root = useRef<SVGSVGElement>(null);
  const logoGroup = useRef<SVGGElement>(null);

  useEffect(() => {
    const figure = root.current;
    const logoEl = logoGroup.current;
    const section = figure?.closest("section");
    const head = figure?.querySelector<SVGGElement>(`.${styles.head}`);
    const eye = figure?.querySelector<SVGGElement>(`.${styles.eye}`);
    const lid = figure?.querySelector<SVGPathElement>(`.${styles.lid}`);
    const arm = figure?.querySelector<SVGGElement>(`.${styles.arm}`);
    const marks = figure ? [...figure.querySelectorAll<SVGPathElement>(`.${styles.mark}`)] : [];
    if (!figure || !section || !head || !eye || !lid || !arm) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let pointerX = -1;
    let pointerY = -1;
    let frame = 0;
    let previous = 0;
    let nextBlink = 0;
    let painted = 0;
    let lastCard: Element | null = null;
    const tilt = { v: 0, vel: 0, to: 0 };
    const look = { v: 0, vel: 0, to: 0 };

    const step = (s: typeof tilt, dt: number, k: number, d: number) => {
      s.vel += ((s.to - s.v) * k - s.vel * d) * dt;
      s.v += s.vel * dt;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (previous || now)) / 1000);
      previous = now;

      if (pointerX < 0) {
        // Idle: glance between the canvas and the room.
        tilt.to = Math.sin(now / 2100) * 5 + 4;
        look.to = Math.sin(now / 1500) * 1.2;
      } else {
        const box = figure.getBoundingClientRect();
        const scale = box.height / 456;
        const dx = pointerX - (box.left + 100 * scale);
        const dy = pointerY - (box.top + 128 * scale);
        tilt.to = Math.max(-8, Math.min(22, (Math.atan2(dy, Math.max(60, Math.abs(dx))) * 180) / Math.PI * 0.6));
        look.to = Math.max(-1.6, Math.min(1.6, dy / 150));
      }
      step(tilt, dt, 110, 13);
      step(look, dt, 240, 20);
      head.style.transform = `rotate(${tilt.v.toFixed(2)}deg)`;
      eye.style.transform = `translate(${pointerX >= 0 ? 1.5 : 0}px, ${look.v.toFixed(2)}px)`;

      if (!nextBlink) nextBlink = now + 1800 + Math.random() * 3000;
      const blink = now > nextBlink ? Math.sin(Math.min(1, (now - nextBlink) / 160) * Math.PI) : 0;
      if (now - nextBlink > 160) nextBlink = now + 2200 + Math.random() * 3500;
      lid.style.transform = `scaleY(${blink.toFixed(3)})`;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    const leave = () => {
      pointerX = pointerY = -1;
    };

    // Hovering a course card makes the painter dab a new stroke onto the canvas.
    const dab = (event: PointerEvent) => {
      const card = (event.target as Element).closest("[data-course]");
      if (!card || card === lastCard) return;
      lastCard = card;
      arm.classList.remove(styles.dabbing);
      void arm.getBoundingClientRect();
      arm.classList.add(styles.dabbing);
      if (painted === marks.length) {
        marks.forEach((mark) => mark.classList.remove(styles.painted));
        painted = 0;
      }
      marks[painted].classList.add(styles.painted);
      painted += 1;
    };
    const out = (event: PointerEvent) => {
      if (!(event.relatedTarget as Element | null)?.closest?.("[data-course]")) lastCard = null;
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = previous = nextBlink = 0;
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerover", dab);
      section.removeEventListener("pointerout", out);
      [head, eye, lid].forEach((part) => part.style.removeProperty("transform"));
    };
    const start = () => {
      stop();
      if (!motion.matches) return;
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      section.addEventListener("pointerover", dab);
      section.addEventListener("pointerout", out);
      frame = requestAnimationFrame(tick);
    };

    start();
    motion.addEventListener("change", start);

    // Paint the GAA logo onto the easel canvas when the painter enters view near About the Academy.
    let logoPainted = false;
    let logoTl: gsap.core.Timeline | null = null;
    const paintLogo = () => {
      if (logoPainted || !logoEl) return;
      logoPainted = true;

      if (!motion.matches) {
        gsap.set(logoEl, { opacity: 1, scaleX: 1 });
        return;
      }

      logoTl = gsap.timeline();
      logoTl
        .fromTo(
          logoEl,
          { opacity: 0, scaleX: 0.02, svgOrigin: "206 225" },
          {
            opacity: 1,
            scaleX: 1,
            svgOrigin: "206 225",
            duration: 1.5,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          arm,
          {
            rotation: -7,
            x: -3,
            duration: 0.25,
            yoyo: true,
            repeat: 5,
            ease: "sine.inOut",
            clearProps: "transform",
          },
          0
        );
    };

    const checkVisible = () => {
      if (logoPainted) return;
      const rect = figure.getBoundingClientRect();
      if (
        rect.width > 0 &&
        rect.left < window.innerWidth * 0.9 &&
        rect.right > 40 &&
        rect.top < window.innerHeight * 0.85 &&
        rect.bottom > 40
      ) {
        paintLogo();
      }
    };

    window.addEventListener("scroll", checkVisible, { passive: true });
    window.addEventListener("resize", checkVisible, { passive: true });
    checkVisible();

    return () => {
      stop();
      window.removeEventListener("scroll", checkVisible);
      window.removeEventListener("resize", checkVisible);
      logoTl?.kill();
      motion.removeEventListener("change", start);
    };
  }, []);

  return (
    <svg ref={root} className={styles.painter} viewBox="0 0 300 456" aria-hidden="true" focusable="false">
      <g className={styles.outline}>
        {/* Easel: three legs, a ledge, and the canvas being worked on. */}
        <path d="M243 140 202 456m41-316 42 316m-42-316 4 316" />
        <path d="M188 286h104v10H188Z" />
        <path d="M196 168h92v114h-92Z" />
        <path className={styles.detail} d="M200 172h84v106h-84Z" />
        <g ref={logoGroup} style={{ opacity: 0 }}>
          <image
            href="/gaa_logo_mark.png"
            x="206"
            y="189"
            width="72"
            height="72"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
        {strokes.map((d, index) => (
          <path key={d} className={styles.mark} d={d} pathLength={1} stroke={palette[index]} />
        ))}

        {/* Trousers and shoes. */}
        <path d="M66 300c-2 50-6 104-8 152h32l12-118 8 118h32l-6-152Z" />
        <path className={styles.detail} d="M102 334V312m-34 82q6 4 6 12m52-12q-5 5-4 12" />

        {/* Palette held low in the far hand. */}
        <path d="M30 252c-6-14 6-26 26-24 22 2 30 14 26 24-3 9-13 8-18 4-3 8-14 9-22 6-6-2-10-5-12-10Z" />
        <circle cx="44" cy="244" r="4" fill="#f48332" />
        <circle cx="58" cy="240" r="4" fill="#468ee3" />
        <circle cx="70" cy="246" r="4" fill="#60be54" />
        <circle cx="50" cy="256" r="3.5" fill="#ffcf36" />
        <path d="M70 158c-14 6-18 30-20 52l-4 34 14 4 10-40" />

        {/* Painter's smock, with a pocket of brushes. */}
        <path d="M70 150c14-10 44-12 58-2 8 30 12 70 14 104l6 54c-30 10-62 10-90 2l6-56c2-38 0-72 6-102Z" />
        <path className={styles.detail} d="m86 146 14 16 12-16m-12 16v120M64 296q38 8 80 0" />
        <path d="M112 232h22l-2 24h-18Z" />
        <path className={styles.detail} d="m118 232-2-16m8 16 2-20m4 20 4-14" />
        <path className={styles.splat} d="M80 210q4-4 7 0t-3 5q-6 1-4-5Zm34 50q3-3 5 0t-3 3q-3 0-2-3Z" />

        <g className={styles.head}>
          {/* Neck, face, curls, beret. */}
          <path d="M92 132v18q8 4 16 0v-18" />
          <path d="M80 96c0-20 14-32 30-30 16 2 24 14 24 28 0 4 3 7 6 10q1 3-3 4l-3 1c1 6 0 12-6 14-5 2-10 2-14 1l-2 8q-12 4-20-2c-8-8-12-20-12-34Z" />
          <g className={styles.eye}>
            <path className={styles.ink} d="M121 92q2-1 2 2t-2 2q-2 0-1-3Z" />
          </g>
          <path className={styles.lid} d="M118 90h7v7h-7Z" />
          <path className={styles.detail} d="M116 86q4-2 7 0m-3 26q5 3 9-1" />
          <path d="M80 100c-4-12 0-26 12-32 4 6 2 14-2 18 0 6-2 10-6 14" />
          <path className={styles.detail} d="M86 78c-4 6-2 12-6 18" />
          <path d="M98 98c-5-6-12-2-10 5 0 5 4 9 9 8" />
          <path className={styles.beret} d="M76 74c-6-10 6-20 24-24 18-4 36 0 40 10 3 8-8 12-24 14-16 2-32 6-40 0Z" />
          <path d="M104 50c-2-4 0-8 3-7s3 4 2 7" />
        </g>

        <g className={styles.arm}>
          {/* Brush arm reaching to the canvas. */}
          <path d="M122 154c14 8 22 26 28 44l26-12 6 12-32 22c-8 4-14 0-18-8l-14-36" />
          <path d="M176 186c4-4 10-4 12 0 2 3 0 7-4 8l-6 2Z" />
          <path className={styles.brush} d="m184 190 22-14" />
          <path className={styles.tip} d="m204 177 6-4 2 2-5 4Z" />
          <path className={styles.detail} d="M136 186q6 2 10 8" />
        </g>
      </g>
    </svg>
  );
}
