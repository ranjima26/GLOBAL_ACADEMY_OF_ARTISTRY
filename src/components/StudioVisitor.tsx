"use client";

import { useEffect, useRef } from "react";
import styles from "./StudioVisitor.module.css";

export default function StudioVisitor() {
  const visitor = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const figure = visitor.current;
    const q = <T extends Element>(name: string) => figure?.querySelector<T>(`.${styles[name]}`) ?? null;
    const head = q<SVGGElement>("head");
    const torso = q<SVGGElement>("torso");
    const arm = q<SVGGElement>("arm");
    const eye = q<SVGGElement>("eye");
    const lid = q<SVGPathElement>("lid");
    const smile = q<SVGPathElement>("smile");
    const mouth = q<SVGPathElement>("mouth");
    if (!figure || !head || !torso || !arm || !eye || !lid || !smile || !mouth) return;
    const parts = [figure, head, torso, arm, eye, lid];

    const desktop = window.matchMedia("(min-width: 701px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)");
    let width = 1;
    let end = 0;
    let distance = 0;
    let pointerX = -1;
    let pointerY = -1;
    let lastMove = 0;
    let nextBlink = 0;
    let frame = 0;
    let previous = 0;

    // Springs: value, velocity, target. Stiffness/damping tuned for a soft, slightly bouncy head.
    const spring = () => ({ v: 0, vel: 0, to: 0 });
    const tilt = spring();
    const facing = { v: 1, vel: 0, to: 1 };
    const eyeX = spring();
    const eyeY = spring();
    const raise = spring();
    const joy = spring();
    const step = (s: { v: number; vel: number; to: number }, dt: number, k = 120, d = 14) => {
      s.vel += ((s.to - s.v) * k - s.vel * d) * dt;
      s.v += s.vel * dt;
    };

    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (previous || now)) / 1000);
      previous = now;

      const bounds = figure.getBoundingClientRect();
      const scale = bounds.height / 456;
      const neckX = bounds.left + 102 * scale;
      const neckY = bounds.top + 117 * scale;
      const idle = pointerX < 0 || now - lastMove > 2500;

      if (idle) {
        // Idle: drift the gaze slowly around the room, facing forward.
        facing.to = 1;
        tilt.to = Math.sin(now / 1700) * 6 + Math.sin(now / 610) * 2;
        eyeX.to = Math.sin(now / 1300) * 1.2;
        eyeY.to = Math.sin(now / 900) * 0.8;
        raise.to = 0;
        joy.to = 0;
      } else {
        const dx = pointerX - neckX;
        const dy = pointerY - neckY;
        const angle = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
        const near = Math.hypot(dx, dy) < 220 * scale + 90;
        facing.to = dx < 0 ? -1 : 1;
        tilt.to = Math.max(-24, Math.min(24, angle * 0.8));
        eyeX.to = 2.2;
        eyeY.to = Math.max(-1.6, Math.min(1.6, dy / 160));
        raise.to = near ? 1 : 0;
        joy.to = near ? 1 : 0;
      }

      step(tilt, dt);
      step(facing, dt, 90, 13);
      step(eyeX, dt, 260, 20);
      step(eyeY, dt, 260, 20);
      step(raise, dt, 70, 11);
      step(joy, dt, 90, 14);

      const walk = Math.sin(distance * 9) * 1.4;
      const breath = 1 + Math.sin(now / 900) * 0.008;
      head.style.transform = `rotate(${tilt.v.toFixed(2)}deg)`;
      torso.style.transform = `rotate(${walk.toFixed(2)}deg) scaleY(${breath.toFixed(4)})`;
      arm.style.transform = `rotate(${(Math.sin(distance * 10) * 2.5 - raise.v * 9).toFixed(2)}deg)`;
      eye.style.transform = `translate(${eyeX.v.toFixed(2)}px, ${eyeY.v.toFixed(2)}px)`;

      if (!nextBlink) nextBlink = now + 2000 + Math.random() * 3000;
      const blink = now > nextBlink ? Math.sin(Math.min(1, (now - nextBlink) / 160) * Math.PI) : 0;
      if (now - nextBlink > 160) nextBlink = now + 2200 + Math.random() * 3500;
      lid.style.transform = `scaleY(${blink.toFixed(3)})`;
      smile.style.opacity = joy.v.toFixed(3);
      mouth.style.opacity = (1 - joy.v).toFixed(3);

      const travel = Math.min(1, distance);
      const exit = Math.max(0, Math.min(1, (distance - end) / 0.65));
      figure.style.transform = `translateX(calc(-50% - ${22 * travel + 28 * exit}vw))`;
    };

    const scroll = () => {
      distance = Math.min(end + 0.65, Math.max(0, window.scrollX) / width);
    };

    const resize = () => {
      width = window.innerWidth || 1;
      const about = document.getElementById("about");
      // Stay visible from Hero through About the academy, then exit before Mentors.
      end = about ? (about.offsetLeft + about.offsetWidth * 0.25) / width : 3;
      scroll();
    };

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      lastMove = performance.now();
    };

    const leave = () => {
      pointerX = pointerY = -1;
    };

    const disconnect = () => {
      window.removeEventListener("pointermove", look);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frame);
      frame = previous = nextBlink = 0;
      pointerX = pointerY = -1;
      parts.forEach((part) => part.style.removeProperty("transform"));
      smile.style.removeProperty("opacity");
      mouth.style.removeProperty("opacity");
    };

    const configure = () => {
      disconnect();
      figure.toggleAttribute("data-travelling", desktop.matches);
      if (!desktop.matches) return;
      resize();
      window.addEventListener("pointermove", look, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", resize);
      frame = window.requestAnimationFrame(tick);
    };

    configure();
    desktop.addEventListener("change", configure);
    return () => {
      disconnect();
      desktop.removeEventListener("change", configure);
    };
  }, []);

  return (
    <svg ref={visitor} className={styles.visitor} viewBox="0 0 198 456" aria-hidden="true" focusable="false">
      <g className={styles.outline}>
        {/* Wide trousers. The seams continue below the edge of the room. */}
        <path d="M63 303q32-9 61 0c4 24 10 50 15 70 7 28 13 58 15 92h-45l-24-94-8-35Z" />
        <path d="M61 304q28-9 58 0l-7 35c-4 18-9 37-9 55l2 71H53c-2-28-1-51 1-76 2-28 0-55 7-85Z" />
        <path className={styles.detail} d="M91 329c-1 21-12 53-12 74l2 54m38-111 3 24m-62 23q3 9 2 16m42-25q9-5 14-4" />

        <g className={styles.torso}>
          {/* The back sleeve sits behind the work shirt and the book. */}
          <path d="M111 120c12 0 18 15 21 35l9 51 10 36-22 10c-5-20-14-40-18-63l-11-44Z" />
          <path d="M83 105q17-5 27 0l7 13-10 25-27-16Z" />
          <path d="M81 115c-16 2-25 12-30 31-7 31 0 58-2 89-1 21-7 50-10 76 9 5 28 4 43 6 17 2 36 4 51-2l-4-34c-1-20 4-38 2-55-2-36-5-74-16-102l-8-7-9 9Z" />
          <path d="m82 111 17 14-6 17-21-17Zm20 14 9-13 7 10-7 14Z" />
          <path className={styles.detail} d="M106 138c7 20 9 41 10 64m7 68 2 37M43 306c23 5 61 10 83 7M49 281q4 6 3 15" />
          <path d="m52 267 19 3-3 24-8 3-10-5Z" />
          <path className={styles.detail} d="m52 273 18 2" />
          <circle className={styles.ink} cx="110" cy="145" r="1.5" />
          <circle className={styles.ink} cx="115" cy="173" r="1.5" />

          <g className={styles.head}>
            {/* A soft beret, a few escaped curls and an orange studio pencil. */}
            <path d="M80 52c12-16 31-19 43-11 8 6 10 17 9 26 0 4 2 9 7 14 2 3 2 5-2 6l-6 1c0 5 1 10-2 14-4 5-13 5-18 5l-1 9c-5 5-14 9-19 8l-5-19c-8-10-15-16-15-31Z" />
            <path className={styles.detail} d="M122 67q4-2 7 0m-12 40q-5-1-8-4" />
            <path className={`${styles.detail} ${styles.mouth}`} d="M122 95q4 1 8-1" />
            <path className={`${styles.detail} ${styles.smile}`} d="M121 93q5 5 10 0" />
            <g className={styles.eye}>
              <path className={styles.ink} d="M127 72q2-1 2 2t-2 2q-2 0-1-3Z" />
            </g>
            {/* Eyelid: scaled from 0 to 1 to blink. */}
            <path className={styles.lid} d="M124 70h7v7h-7Z" />
            <path d="M78 45q25-15 45 0c7 3 8 11 6 16-3 1-5-2-7-5 1 5-1 8-3 10-4-2-8-4-10-7-1 7-3 13-9 17l-5 2-2 12c-3 6-4 11 0 18-4 2-8-1-10-4l2 8q-8 1-13-6c-4 3-11 1-12-4 4 0 6-2 6-7-6 2-10-1-11-5 5 1 7-4 7-8-5 3-9 0-11-3 6 0 7-6 9-11 2-9 6-17 18-23Z" />
            <path className={styles.detail} d="M81 57c-10 9-9 19-17 25m26-24c-10 8-5 20-17 30m14-8c-3 6-3 15-9 18m33-49q4 5 9 8" />
            <path className={styles.pencil} d="m76 62 3-3 26 29-1 5-4-2Z" />
            <path d="M104 80c-5-6-12-2-10 5 0 5 4 9 9 8" />
            <path className={styles.detail} d="M98 84q3-3 5 3" />
            <path d="M64 57c-7 1-13-3-14-9-1-6 2-10 8-12 9-4 17-10 26-16 11-7 25-8 37-5 8 1 14 4 19 9 4 4 3 10-3 14-12 8-30 11-44 15-10 3-22 7-29 4Z" />
            <path d="M66 56c13 2 27-7 40-10 10-3 20-5 29-8l-1 7c-13 4-25 6-36 10-12 3-23 8-31 6Z" />
            <path className={styles.detail} d="M58 46c9 1 20-4 26-8m26-17c6-2 13-1 17 2" />
            <path d="M90 17c-3-3-6-6-4-9 3-3 6 0 7 3l2 5Z" />
          </g>

          <g className={styles.arm}>
            {/* A spiral-bound sketchbook held against the folds of the near sleeve. */}
            <g transform="rotate(-8 137 248)">
              <path className={styles.ink} d="m112 204 54 1 1 92-55-1Z" />
              <path d="m109 201 54 1 1 91-55-1Z" />
              <path className={styles.detail} d="m112 288 47 1m-41-83c-3-2-2-7 1-7 2 0 3 3 2 5m6 2c-3-2-2-7 1-7 2 0 3 3 2 5m6 2c-3-2-2-7 1-7 2 0 3 3 2 5m6 2c-3-2-2-7 1-7 2 0 3 3 2 5m6 2c-3-2-2-7 1-7 2 0 3 3 2 5" />
              <path className={styles.detail} d="m142 249 3-10 2 8 7-3-4 8 6 3-9 1-2 8-2-9-7 4 4-7-7-2Z" />
            </g>
            <path d="M113 217c4-2 7-7 10-10 4-4 8-6 11-4 2 1 0 4-3 7l13-6c3-1 4 2 2 4 4-1 5 2 2 5 2 1 2 3-1 5l-13 10q-5 3-12 4Z" />
            <path className={styles.detail} d="m133 216 13-8m-10 12 12-7m-12 11 10-6" />
            <path d="M72 131c-12 2-17 17-19 31-4 27-8 52-7 75 0 12 4 21 13 23 10 3 21-5 30-11l35-19-9-18-34 12c4-19 8-38 10-58 1-14-3-23-8-28" />
            <path d="m112 213 8-3 12 18-10 7Z" />
            <path className={styles.detail} d="M81 224q-11 4-16 11m-14-11q4 7 8 9m-3 17q8 2 16-1m1-105c5 2 8 5 9 10m35 62 8 13" />
          </g>
        </g>
      </g>
    </svg>
  );
}
