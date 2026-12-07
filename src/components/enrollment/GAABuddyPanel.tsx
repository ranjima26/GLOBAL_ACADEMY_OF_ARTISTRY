"use client";

import { useEffect, useRef } from "react";
import type {
  FloatingObjectType,
  RobotBodyAnimation,
  RobotExpression,
  RobotState,
  SpeechBubbleItem,
} from "@/types/robot";
import GAABuddyMascot from "./GAABuddyMascot";
import RobotSpeechBubble from "./RobotSpeechBubble";
import styles from "./EnrollmentModal.module.css";

interface GAABuddyPanelProps {
  open: boolean;
  robotState: RobotState;
  expression: RobotExpression;
  animation: RobotBodyAnimation;
  floatingObjects: FloatingObjectType[];
  bubbles: SpeechBubbleItem[];
  isPaused: boolean;
  reducedMotion: boolean;
  onTogglePause?: () => void;
  onReplay?: () => void;
  onWakeUp: () => void;
}

const CONFETTI_PIECES = [
  { left: "14%", color: "#FFC12B", delay: "0ms" },
  { left: "26%", color: "#0994C6", delay: "120ms" },
  { left: "38%", color: "#73BD5E", delay: "60ms" },
  { left: "52%", color: "#FFC12B", delay: "180ms" },
  { left: "66%", color: "#0994C6", delay: "90ms" },
  { left: "78%", color: "#73BD5E", delay: "210ms" },
  { left: "88%", color: "#FFC12B", delay: "40ms" },
];

export default function GAABuddyPanel({
  open,
  robotState,
  expression,
  animation,
  floatingObjects,
  bubbles,
  isPaused,
  reducedMotion,
  onWakeUp,
}: GAABuddyPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return;

    const updateGaze = (clientX: number, clientY: number) => {
      const panel = panelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = (clientX - cx) / Math.max(180, rect.width);
      const ny = (clientY - cy) / Math.max(180, rect.height);
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
      onWakeUp();
    };

    const onPointerMove = (e: PointerEvent) => {
      updateGaze(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updateGaze(e.clientX, e.clientY);
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || typeof target.getBoundingClientRect !== "function") return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      updateGaze(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };

    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("focusin", onFocusIn, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("focusin", onFocusIn);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [open, onWakeUp]);

  const showConfetti = robotState === "success" && !reducedMotion;

  return (
    <div ref={panelRef} className={styles.buddyPanel}>
      {/* HTML Speech Bubble Overlay */}
      <RobotSpeechBubble bubbles={bubbles} reducedMotion={reducedMotion} />

      {/* Cute Moving 2D Mascot */}
      <div className={styles.canvasWrap}>
        <GAABuddyMascot
          active={open && !isPaused}
          animation={animation}
          expression={expression}
          floatingObjects={floatingObjects}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Lightweight GAA Confetti on Success */}
      {showConfetti && (
        <div className={styles.confettiLayer} aria-hidden="true">
          {CONFETTI_PIECES.map((c, idx) => (
            <span
              key={idx}
              className={styles.confettiPiece}
              style={{
                left: c.left,
                background: c.color,
                animationDelay: c.delay,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
