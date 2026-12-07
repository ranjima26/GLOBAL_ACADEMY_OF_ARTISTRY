"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { SpeechBubbleItem } from "@/types/robot";
import styles from "./EnrollmentModal.module.css";

interface SingleBubbleProps {
  bubble: SpeechBubbleItem;
  reducedMotion: boolean;
}

function SingleBubble({ bubble, reducedMotion }: SingleBubbleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [showDots, setShowDots] = useState(Boolean(bubble.showTypingDots));

  useEffect(() => {
    if (!bubble.showTypingDots) return;
    const t = window.setTimeout(() => setShowDots(false), 550);
    return () => window.clearTimeout(t);
  }, [bubble.showTypingDots]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.88, y: 10 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.42,
        ease: "back.out(1.45)",
        clearProps: "transform,opacity",
      }
    );
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className={`${styles.speechBubble} ${
        bubble.tone === "yellow" ? styles.speechBubbleYellow : styles.speechBubbleLight
      }`}
    >
      {showDots ? (
        <span className={styles.typingDots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <span>{bubble.text}</span>
      )}
      <svg
        className={styles.speechTailSvg}
        viewBox="0 0 24 18"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 0 C4 9, 2 14, 0 17 C7 15, 14 10, 20 0 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

interface RobotSpeechBubbleProps {
  bubbles: SpeechBubbleItem[];
  reducedMotion: boolean;
}

export default function RobotSpeechBubble({
  bubbles,
  reducedMotion,
}: RobotSpeechBubbleProps) {
  return (
    <div className={styles.bubbleStack} aria-hidden="true">
      {bubbles.slice(-1).map((bubble) => (
        <SingleBubble key={bubble.key} bubble={bubble} reducedMotion={reducedMotion} />
      ))}
    </div>
  );
}
