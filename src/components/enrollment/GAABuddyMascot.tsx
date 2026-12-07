"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type {
  FloatingObjectType,
  RobotBodyAnimation,
  RobotExpression,
} from "@/types/robot";
import styles from "./EnrollmentModal.module.css";

interface GAABuddyMascotProps {
  active: boolean;
  animation: RobotBodyAnimation;
  expression: RobotExpression;
  floatingObjects: FloatingObjectType[];
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

const BADGE_POSITIONS = [
  { top: "24%", left: "14%" },
  { top: "28%", right: "14%" },
  { bottom: "26%", left: "16%" },
  { bottom: "24%", right: "16%" },
];

function FloatingBadgeIcon({ type }: { type: FloatingObjectType }) {
  switch (type) {
    case "cube":
      return "🧊";
    case "clapperboard":
      return "🎬";
    case "palette":
      return "🎨";
    case "uiCard":
      return "📐";
    case "chart":
      return "📈";
    case "cursor":
      return "🖱️";
    case "pencil":
      return "✏️";
    case "sparkle":
    default:
      return "✨";
  }
}

export default function GAABuddyMascot({
  active,
  animation,
  expression,
  floatingObjects,
  pointerRef,
  reducedMotion,
}: GAABuddyMascotProps) {
  const svgFlyRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const leftHandRef = useRef<SVGGElement>(null);
  const rightHandRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  const [isBlinking, setIsBlinking] = useState(false);

  // Random blink every 3–6 seconds
  useEffect(() => {
    if (!active || reducedMotion || expression === "sleeping" || expression === "happy") {
      return;
    }
    let timeoutId: number;
    const scheduleBlink = () => {
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => setIsBlinking(false), 150);
        scheduleBlink();
      }, 3000 + Math.random() * 3000);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [active, reducedMotion, expression]);

  // Continuous gentle hover & cursor eye/head tracking
  useEffect(() => {
    if (!active || reducedMotion) return;

    let frame = 0;
    let currentX = 0;
    let currentY = 0;
    let prevX = 0;
    const start = performance.now();

    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      const t = (now - start) / 1000;

      // Smoothly interpolate cursor tracking for flying around the panel
      const targetX = pointerRef.current.x;
      const targetY = pointerRef.current.y;
      prevX = currentX;
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      const vx = currentX - prevX;

      const floatY =
        animation === "celebrate"
          ? -Math.abs(Math.sin(t * 5)) * 14
          : Math.sin(t * 2.3) * 7;

      // Physically fly the entire robot SVG toward the cursor with jetpack banking tilt
      if (svgFlyRef.current) {
        const flyX = currentX * 62;
        const flyY = Math.max(-24, currentY * 46);
        const bank = Math.max(-14, Math.min(14, currentX * 6 + vx * 140));
        svgFlyRef.current.style.transform = `translate3d(${flyX.toFixed(2)}px, ${flyY.toFixed(2)}px, 0) rotate(${bank.toFixed(2)}deg)`;
      }

      if (bodyRef.current) {
        bodyRef.current.style.transform = `translateY(${floatY.toFixed(2)}px)`;
      }
      if (shadowRef.current) {
        const s = 1 - floatY * 0.012;
        shadowRef.current.style.transform = `scaleX(${s.toFixed(3)})`;
      }
      if (headRef.current) {
        const rot =
          currentX * 10 +
          (animation === "headTilt" ? 8 : animation === "thinking" ? -7 : 0);
        const hx = currentX * 3;
        const hy = currentY * 4;
        headRef.current.style.transform = `translate(${hx.toFixed(2)}px, ${hy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
      }
      if (eyesRef.current) {
        const ex = currentX * 8;
        const ey =
          currentY * 5 + (expression === "thinking" ? -4 : expression === "sad" ? 3 : 0);
        eyesRef.current.style.transform = `translate(${ex.toFixed(2)}px, ${ey.toFixed(2)}px)`;
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, reducedMotion, animation, expression, pointerRef]);

  // Body gesture animations (hands) via GSAP
  useEffect(() => {
    if (!active || reducedMotion) return;
    const lh = leftHandRef.current;
    const rh = rightHandRef.current;
    if (!lh || !rh) return;

    gsap.killTweensOf([lh, rh]);
    const origin = "50% 50%";

    switch (animation) {
      case "wave":
        gsap.to(lh, {
          x: -6,
          y: -16,
          rotation: -16,
          transformOrigin: origin,
          duration: 0.35,
          ease: "power2.out",
          onComplete: () => {
            gsap.to(lh, {
              rotation: 12,
              transformOrigin: origin,
              duration: 0.28,
              yoyo: true,
              repeat: 5,
              ease: "sine.inOut",
            });
          },
        });
        gsap.to(rh, { x: 0, y: 0, rotation: 0, transformOrigin: origin, duration: 0.4 });
        break;
      case "pointChest":
        gsap.to(rh, { x: -12, y: -4, rotation: -14, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        gsap.to(lh, { x: 0, y: 0, rotation: 0, transformOrigin: origin, duration: 0.4 });
        break;
      case "openArms":
        gsap.to(lh, { x: -10, y: -8, rotation: -12, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        gsap.to(rh, { x: 10, y: -8, rotation: 12, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        break;
      case "pointFloating":
        gsap.to(lh, { x: -8, y: -14, rotation: -18, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        gsap.to(rh, { x: 6, y: -6, rotation: 8, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        break;
      case "pointRight":
        gsap.to(rh, { x: 10, y: -6, rotation: 16, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        gsap.to(lh, { x: 0, y: 0, rotation: 0, transformOrigin: origin, duration: 0.4 });
        break;
      case "thumbsUp":
        gsap.to(lh, { x: -6, y: -12, rotation: -10, transformOrigin: origin, duration: 0.4, ease: "back.out(1.6)" });
        gsap.to(rh, { x: 0, y: 0, rotation: 0, transformOrigin: origin, duration: 0.4 });
        break;
      case "celebrate":
        gsap.to(lh, {
          x: -8,
          y: -20,
          rotation: -18,
          transformOrigin: origin,
          duration: 0.35,
          yoyo: true,
          repeat: 5,
          ease: "sine.inOut",
        });
        gsap.to(rh, {
          x: 8,
          y: -20,
          rotation: 18,
          transformOrigin: origin,
          duration: 0.35,
          yoyo: true,
          repeat: 5,
          ease: "sine.inOut",
        });
        break;
      case "thinking":
        gsap.to(rh, { x: -8, y: -14, rotation: -12, transformOrigin: origin, duration: 0.45, ease: "power2.out" });
        gsap.to(lh, { x: 0, y: 4, rotation: 0, transformOrigin: origin, duration: 0.4 });
        break;
      case "concerned":
        gsap.to(lh, { x: 4, y: 4, rotation: 8, transformOrigin: origin, duration: 0.4 });
        gsap.to(rh, { x: -4, y: 4, rotation: -8, transformOrigin: origin, duration: 0.4 });
        break;
      default:
        gsap.to([lh, rh], { x: 0, y: 0, rotation: 0, transformOrigin: origin, duration: 0.5, ease: "power2.out" });
        break;
    }
  }, [active, animation, reducedMotion]);

  const showClosedEyes = isBlinking || expression === "sleeping";

  return (
    <div className={styles.mascotStage}>
      {/* Floating Course Badges */}
      {floatingObjects.slice(0, 4).map((obj, idx) => (
        <span
          key={`${obj}-${idx}`}
          className={styles.floatingBadge}
          style={{
            ...BADGE_POSITIONS[idx],
            animationDelay: `${idx * 180}ms`,
          }}
          aria-hidden="true"
        >
          <FloatingBadgeIcon type={obj} />
        </span>
      ))}

      <svg
        ref={svgFlyRef}
        className={styles.artieSvg}
        viewBox="0 0 260 290"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="cyanGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="65%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="thrusterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id="visorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#050b14" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse
          ref={shadowRef}
          cx="130"
          cy="256"
          rx="42"
          ry="8"
          fill="#94a3b8"
          opacity="0.4"
          style={{ transformOrigin: "130px 256px" }}
        />

        {/* Floating Mascot Body */}
        <g ref={bodyRef}>
          {/* Thruster Cone & Ring */}
          <polygon points="112,212 148,212 130,242" fill="url(#thrusterGrad)" />
          <ellipse
            cx="130"
            cy="242"
            rx="10"
            ry="3.5"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            opacity="0.7"
          />

          {/* Tapered Pod Torso */}
          <path
            d="M94 152 H166 L150 212 C148 216 112 216 110 212 Z"
            fill="url(#bodyGrad)"
            stroke="#cbd5e1"
            strokeWidth="2"
          />

          {/* Chest Core Ring */}
          <circle cx="130" cy="182" r="15" fill="#0f172a" stroke="#0994c6" strokeWidth="2.5" />
          <circle cx="130" cy="182" r="9" fill="#0ea5e9" opacity="0.35" />
          <circle cx="130" cy="182" r="4.5" fill="#ffc12b" />

          {/* Left Floating Hand */}
          <g ref={leftHandRef} style={{ transformOrigin: "72px 176px" }}>
            <rect
              x="60"
              y="164"
              width="22"
              height="24"
              rx="11"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            <circle cx="75" cy="182" r="4.5" fill="#0ea5e9" />
          </g>

          {/* Right Floating Hand + Stylus Wand */}
          <g ref={rightHandRef} style={{ transformOrigin: "188px 176px" }}>
            <line
              x1="186"
              y1="188"
              x2="205"
              y2="148"
              stroke="#0f172a"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="206" cy="146" r="4.5" fill="#ffc12b" />
            <rect
              x="176"
              y="164"
              width="22"
              height="24"
              rx="11"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
          </g>

          {/* Head Group */}
          <g ref={headRef} style={{ transformOrigin: "130px 110px" }}>
            {/* Signal Arcs above Antenna */}
            <path
              d="M112 22 Q130 12 148 22"
              stroke="#ffc12b"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M118 29 Q130 22 142 29"
              stroke="#ffc12b"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Antenna */}
            <line x1="130" y1="45" x2="130" y2="62" stroke="#475569" strokeWidth="3.5" />
            <circle cx="130" cy="40" r="10" fill="#0f172a" />
            <circle cx="130" cy="40" r="6.5" fill="#ffc12b" />

            {/* Blue Ear Capsules */}
            <rect
              x="56"
              y="88"
              width="14"
              height="34"
              rx="7"
              fill="#0ea5e9"
              stroke="#0f172a"
              strokeWidth="3"
            />
            <rect
              x="190"
              y="88"
              width="14"
              height="34"
              rx="7"
              fill="#0ea5e9"
              stroke="#0f172a"
              strokeWidth="3"
            />

            {/* White Rounded Head */}
            <rect
              x="66"
              y="60"
              width="128"
              height="90"
              rx="38"
              fill="url(#bodyGrad)"
              stroke="#cbd5e1"
              strokeWidth="2.5"
            />

            {/* Cyan-Rimmed Black Visor */}
            <rect
              x="77"
              y="71"
              width="106"
              height="68"
              rx="24"
              fill="url(#visorGrad)"
              stroke="#0994c6"
              strokeWidth="3"
            />

            {/* Digital Eyes & Mouth */}
            <g ref={eyesRef}>
              {showClosedEyes ? (
                <>
                  <path
                    d="M98 103 H114"
                    stroke="#38bdf8"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M146 103 H162"
                    stroke="#38bdf8"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </>
              ) : expression === "happy" ? (
                <>
                  <path
                    d="M98 106 Q106 96 114 106"
                    stroke="#38bdf8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M146 106 Q154 96 162 106"
                    stroke="#38bdf8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </>
              ) : expression === "celebrating" ? (
                <>
                  <circle cx="106" cy="102" r="11" fill="url(#cyanGlow)" />
                  <circle cx="154" cy="102" r="11" fill="url(#cyanGlow)" />
                  <circle cx="106" cy="102" r="7" fill="#67e8f9" />
                  <circle cx="154" cy="102" r="7" fill="#67e8f9" />
                </>
              ) : (
                <>
                  <circle cx="106" cy="102" r="12" fill="url(#cyanGlow)" />
                  <circle cx="154" cy="102" r="12" fill="url(#cyanGlow)" />
                  <ellipse
                    cx="106"
                    cy="102"
                    rx={expression === "excited" ? 8.5 : 7.5}
                    ry={expression === "curious" ? 9.5 : 8.5}
                    fill="#38bdf8"
                  />
                  <ellipse
                    cx="154"
                    cy="102"
                    rx={expression === "curious" ? 6 : 7.5}
                    ry={expression === "curious" ? 6.5 : 8.5}
                    fill="#38bdf8"
                  />
                  <circle cx="103" cy="99" r="2.2" fill="#e0f2fe" />
                  <circle cx="151" cy="99" r="2.2" fill="#e0f2fe" />
                </>
              )}

              {/* Digital Mouth */}
              {expression === "sad" ? (
                <path
                  d="M119 124 Q130 116 141 124"
                  stroke="#38bdf8"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              ) : expression === "talking" ? (
                <ellipse cx="130" cy="120" rx="8" ry="5" fill="#38bdf8" />
              ) : (
                <path
                  d="M118 117 Q130 126 142 117"
                  stroke="#38bdf8"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              )}
            </g>
          </g>
        </g>
      </svg>

      <span className={styles.artieNamePill}>ARTIE</span>
    </div>
  );
}
