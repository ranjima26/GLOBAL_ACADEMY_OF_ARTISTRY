"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { mentors } from "./mentors";
import MentorPortrait, { type MentorSlot } from "./MentorPortrait";
import MentorDetails from "./MentorDetails";
import MentorNavigation from "./MentorNavigation";
import styles from "./MentorsSection.module.css";

const SLOTS: MentorSlot[] = ["active", "thumb0", "thumb1", "thumb2"];

export default function MentorCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const slotRefs = useRef<Record<MentorSlot, HTMLDivElement | null>>({
    active: null,
    thumb0: null,
    thumb1: null,
    thumb2: null,
  });
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isAnimatingRef = useRef(false);
  const hasMeasuredRef = useRef(false);
  const isTextTransitionRef = useRef(false);
  const hasEnteredRef = useRef(false);
  const textSwapTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);

  // order[0] is active centre portrait; order[1..3] are bottom thumbnails.
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3]);
  const orderRef = useRef<number[]>([0, 1, 2, 3]);
  useEffect(() => {
    orderRef.current = order;
  }, [order]);
  const [displayedIndex, setDisplayedIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const displayedMentor = mentors[displayedIndex];
  const nextMentor = mentors[order[1]];

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const getSlotRect = (slot: MentorSlot) => {
    const el = slotRefs.current[slot];
    if (!el) return null;
    return {
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    };
  };

  // Position all 4 cards into their assigned slot (instant on first paint / resize, animated on order change).
  const syncCardsToOrder = useCallback(
    (currentOrder: number[], animate: boolean, prevActiveIdx?: number) => {
      const reduced = prefersReducedMotion();
      const shouldAnimate = animate && !reduced;

      mentors.forEach((_, idx) => {
        const card = cardRefs.current[idx];
        if (!card) return;
        const rank = currentOrder.indexOf(idx);
        const slot = SLOTS[rank] ?? "thumb2";
        const rect = getSlotRect(slot);
        if (!rect) return;

        // Layer expanding active card on top, shrinking previous active card right behind it.
        const zIndex = rank === 0 ? 4 : idx === prevActiveIdx ? 3 : 2;

        if (!shouldAnimate) {
          gsap.set(card, { ...rect, zIndex });
        } else {
          gsap.to(card, {
            ...rect,
            zIndex,
            duration: 0.9,
            ease: "power3.inOut",
            overwrite: "auto",
          });
        }
      });
    },
    []
  );

  const activateMentor = useCallback(
    (targetId: string) => {
      if (isAnimatingRef.current) return;
      const targetIdx = mentors.findIndex((m) => m.id === targetId);
      if (targetIdx === -1 || targetIdx === order[0]) return;

      const prevActiveIdx = order[0];
      const pos = order.indexOf(targetIdx);
      const nextOrder = [...order.slice(pos), ...order.slice(0, pos)];

      if (prefersReducedMotion()) {
        setOrder(nextOrder);
        setDisplayedIndex(targetIdx);
        syncCardsToOrder(nextOrder, false, prevActiveIdx);
        return;
      }

      isAnimatingRef.current = true;
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, 920);

      // Animate current text upward & out (0.18s), then swap displayedMentor.
      const detailsEl = detailsRef.current;
      const exitTargets = detailsEl
        ? detailsEl.querySelectorAll("[data-mentor-name], [data-mentor-anim]")
        : [];

      gsap.killTweensOf(exitTargets);
      if (textSwapTimerRef.current) window.clearTimeout(textSwapTimerRef.current);

      if (exitTargets.length > 0) {
        gsap.to(exitTargets, {
          y: -12,
          opacity: 0,
          duration: 0.18,
          stagger: 0.02,
          ease: "power2.in",
          onComplete: () => {
            isTextTransitionRef.current = true;
            setDisplayedIndex(targetIdx);
          },
        });
      } else {
        isTextTransitionRef.current = true;
        setDisplayedIndex(targetIdx);
      }

      syncCardsToOrder(nextOrder, true, prevActiveIdx);
      setOrder(nextOrder);
    },
    [order, syncCardsToOrder]
  );

  const handleNext = useCallback(() => {
    activateMentor(mentors[order[1]].id);
  }, [activateMentor, order]);

  const handlePrev = useCallback(() => {
    const lastIdx = order[order.length - 1];
    activateMentor(mentors[lastIdx].id);
  }, [activateMentor, order]);

  // Initial measurement + keep aligned on resize.
  useLayoutEffect(() => {
    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      syncCardsToOrder(orderRef.current, false);
    }

    const onResize = () => syncCardsToOrder(orderRef.current, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [syncCardsToOrder]);

  // Coordinated text entrance after displayedIndex swaps.
  useLayoutEffect(() => {
    if (!isTextTransitionRef.current) return;
    isTextTransitionRef.current = false;

    const detailsEl = detailsRef.current;
    if (!detailsEl) return;

    const nameEl = detailsEl.querySelector("[data-mentor-name]");
    const animEls = detailsEl.querySelectorAll("[data-mentor-anim]");
    if (nameEl) gsap.killTweensOf(nameEl);
    if (animEls.length > 0) gsap.killTweensOf(animEls);

    const tl = gsap.timeline();
    if (nameEl) {
      tl.fromTo(
        nameEl,
        { y: 0, yPercent: 100, opacity: 0 },
        {
          y: 0,
          yPercent: 0,
          opacity: 1,
          duration: 0.56,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0
      );
    }
    if (animEls.length > 0) {
      tl.fromTo(
        animEls,
        { y: 16, yPercent: 0, opacity: 0 },
        {
          y: 0,
          yPercent: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.04
      );
    }
  }, [displayedIndex]);

  // Entrance reveal when section enters viewport (works on both desktop horizontal & mobile vertical).
  useEffect(() => {
    const container = carouselRef.current;
    const sectionEl = container?.closest("section");
    if (!container || !sectionEl) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);

        if (entry.isIntersecting && !hasEnteredRef.current) {
          hasEnteredRef.current = true;
          syncCardsToOrder(orderRef.current, false);
          if (prefersReducedMotion()) return;

          const heading = headingRef.current;
          const thumbs = container.querySelectorAll('[data-active="false"]');
          const activeCard = container.querySelector('[data-active="true"]');
          const detailsEls = detailsRef.current?.querySelectorAll(
            "[data-mentor-name], [data-mentor-anim]"
          );

          const tl = gsap.timeline();
          if (heading) {
            tl.fromTo(
              heading,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.6,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              0
            );
          }

          if (thumbs.length > 0) {
            tl.fromTo(
              thumbs,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              0.08
            );
          }

          if (activeCard) {
            tl.fromTo(
              activeCard,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.9,
                ease: "power3.inOut",
                clearProps: "clipPath",
              },
              0.1
            );
          }

          if (detailsEls && detailsEls.length > 0) {
            tl.fromTo(
              detailsEls,
              { y: 20, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.07,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              0.28
            );
          }
        }
      },
      { threshold: 0.2 }
    );

    io.observe(sectionEl);

    return () => {
      io.disconnect();
      if (textSwapTimerRef.current) window.clearTimeout(textSwapTimerRef.current);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    };
  }, [syncCardsToOrder]);

  const handleNextRef = useRef<() => void>(() => {});
  useEffect(() => {
    handleNextRef.current = handleNext;
  }, [handleNext]);

  // Auto-slide every 3.8 seconds when visible and not hovering a control.
  useEffect(() => {
    if (!isInView || isPaused || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      if (!isAnimatingRef.current) {
        handleNextRef.current();
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isInView, isPaused]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
  };

  return (
    <div
      ref={carouselRef}
      className={styles.carousel}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Meet Our Mentors"
    >
      {/* Vertical Section Heading */}
      <div className={styles.verticalHeadingWrap}>
        <h2 ref={headingRef} id="mentors-title" className={styles.verticalHeading}>
          Meet Our Mentors
        </h2>
      </div>

      {/* Invisible Grid Slot Anchors */}
      <div
        ref={(el) => { slotRefs.current.active = el; }}
        className={`${styles.slotAnchor} ${styles.slotActive}`}
        aria-hidden="true"
      />
      <div
        ref={(el) => { slotRefs.current.thumb0 = el; }}
        className={`${styles.slotAnchor} ${styles.slotThumb0}`}
        aria-hidden="true"
      />
      <div
        ref={(el) => { slotRefs.current.thumb1 = el; }}
        className={`${styles.slotAnchor} ${styles.slotThumb1}`}
        aria-hidden="true"
      />
      <div
        ref={(el) => { slotRefs.current.thumb2 = el; }}
        className={`${styles.slotAnchor} ${styles.slotThumb2}`}
        aria-hidden="true"
      />

      {/* 4 Persistent Mentor Portraits animated between the slot anchors */}
      {mentors.map((mentor, idx) => {
        const rank = order.indexOf(idx);
        const slot = SLOTS[rank] ?? "thumb2";
        return (
          <MentorPortrait
            key={mentor.id}
            mentor={mentor}
            slot={slot}
            onSelect={activateMentor}
            cardRef={(el) => {
              cardRefs.current[idx] = el;
            }}
          />
        );
      })}

      {/* Right Area: Mentor Details */}
      <div className={styles.detailsCell}>
        <MentorDetails ref={detailsRef} mentor={displayedMentor} />
      </div>

      {/* Right Bottom: Circular Yellow Next Button */}
      <div
        className={styles.navCell}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <MentorNavigation
          onNext={handleNext}
          nextMentorName={nextMentor.name}
        />
      </div>
    </div>
  );
}
