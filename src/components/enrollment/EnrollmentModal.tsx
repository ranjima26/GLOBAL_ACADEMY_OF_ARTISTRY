"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { X } from "lucide-react";
import { useGAABuddy } from "@/hooks/useGAABuddy";
import EnrollmentForm from "./EnrollmentForm";
import GAABuddyPanel from "./GAABuddyPanel";
import styles from "./EnrollmentModal.module.css";

interface EnrollmentModalProps {
  open: boolean;
  defaultProgram: string;
  onClose: () => void;
}

export default function EnrollmentModal({
  open,
  defaultProgram,
  onClose,
}: EnrollmentModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isClosingRef = useRef(false);

  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const {
    robotState,
    expression,
    animation,
    floatingObjects,
    bubbles,
    isPaused,
    pushMessage,
    togglePause,
    replayIntro,
    triggerSuccessSequence,
    wakeUp,
  } = useGAABuddy({ open });

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return;
    if (reducedMotion || !overlayRef.current || !cardRef.current) {
      onClose();
      return;
    }

    isClosingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });
    tl.to(cardRef.current, {
      scale: 0.96,
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
    }).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      },
      0.04
    );
  }, [onClose, reducedMotion]);

  // GSAP Modal Opening Animation
  useLayoutEffect(() => {
    if (!open || !overlayRef.current || !cardRef.current) return;
    isClosingRef.current = false;

    if (reducedMotion) return;

    const tl = gsap.timeline();
    tl.fromTo(
      overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.28, ease: "power2.out" },
      0
    ).fromTo(
      cardRef.current,
      { scale: 0.96, opacity: 0, y: 12 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
      0.04
    );

    const formItems = formContainerRef.current?.querySelectorAll("[data-form-stagger]");
    if (formItems && formItems.length > 0) {
      tl.fromTo(
        formItems,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.14
      );
    }

    return () => {
      tl.kill();
    };
  }, [open, reducedMotion]);

  // Escape key & focus trap
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleAnimatedClose();
        return;
      }

      if (e.key === "Tab" && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, handleAnimatedClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enroll-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleAnimatedClose();
      }}
    >
      <div ref={cardRef} className={styles.card}>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          onClick={handleAnimatedClose}
          aria-label="Close enrollment modal"
        >
          <X size={18} aria-hidden="true" />
        </button>

        {/* Left 44%: Interactive 3D GAA Buddy */}
        <GAABuddyPanel
          open={open}
          robotState={robotState}
          expression={expression}
          animation={animation}
          floatingObjects={floatingObjects}
          bubbles={bubbles}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          onTogglePause={togglePause}
          onReplay={replayIntro}
          onWakeUp={wakeUp}
        />

        {/* Right 56%: Enrollment Form */}
        <EnrollmentForm
          key={defaultProgram}
          defaultProgram={defaultProgram}
          onRobotMessage={pushMessage}
          onSubmitSuccess={triggerSuccessSequence}
          onClose={handleAnimatedClose}
          formContainerRef={formContainerRef}
        />
      </div>
    </div>
  );
}
