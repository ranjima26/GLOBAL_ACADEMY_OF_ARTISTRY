"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ShowcaseCard from "./ShowcaseCard";
import ShowcaseModal from "./ShowcaseModal";
import { studentWorks } from "./studentWorks";
import styles from "./StudentShowcase.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sequential release order from the physical A4 paper stack:
 * Topmost card (index 6, far-right destination) slides out first,
 * followed by index 5, 4, 3, 2, 1, leaving index 0 near the stack.
 */
const RELEASE_SCHEDULE = [
  { idx: 6, start: 0.14, duration: 0.36 },
  { idx: 5, start: 0.23, duration: 0.36 },
  { idx: 4, start: 0.32, duration: 0.36 },
  { idx: 3, start: 0.41, duration: 0.36 },
  { idx: 2, start: 0.5, duration: 0.34 },
  { idx: 1, start: 0.59, duration: 0.3 },
  { idx: 0, start: 0.67, duration: 0.26 },
] as const;

const PARALLAX_FACTORS = [0.65, 0.95, 0.85, 1.2, 1.0, 0.9, 0.75];

export default function StudentShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const entranceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const floatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeIndexRef = useRef<number>(3);
  const progressRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState<number>(3);
  const [isSpreadState, setIsSpreadState] = useState<boolean>(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    if (!sectionEl || !stageEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = cardRefs.current.filter((el): el is HTMLDivElement => el !== null);
    const entrances = entranceRefs.current.filter((el): el is HTMLDivElement => el !== null);

    if (reducedMotion) {
      setIsSpreadState(true);
      cards.forEach((card, idx) => {
        const work = studentWorks[idx];
        gsap.set(card, {
          rotation: work.rotation,
          scale: idx === activeIndexRef.current ? 1.04 : 1,
          zIndex: idx === activeIndexRef.current ? 25 : work.pos.zIndex,
        });
      });
      progressRef.current = 1;
      return;
    }

    const mm = gsap.matchMedia();

    const setupStackToSpread = (opts: {
      horizontal: boolean;
      start: string;
      end: string;
      scrub: number;
      pin: boolean;
      stackAxis: "left" | "top";
    }) => {
      cards.forEach((card, idx) => {
        const work = studentWorks[idx];
        gsap.set(card, {
          rotation: work.rotation,
          scale: 1,
          zIndex: 10 + idx,
        });
      });

      const measureStackOffsets = () => {
        entrances.forEach((el) => {
          gsap.set(el, { x: 0, y: 0, rotation: 0, scale: 1 });
        });

        const stageRect = stageEl.getBoundingClientRect();
        const topCard = cards[cards.length - 1];
        const topWidth = topCard ? topCard.offsetWidth : 240;
        const topHeight = topCard ? topCard.offsetHeight : 320;
        const stackCenterX =
          opts.stackAxis === "top"
            ? stageRect.left + stageRect.width * 0.5
            : stageRect.left + stageRect.width * 0.06 + topWidth / 2;
        const stackCenterY =
          opts.stackAxis === "top"
            ? stageRect.top + topHeight * 0.5 + 12
            : stageRect.top + stageRect.height * 0.5;

        return entrances.map((el, idx) => {
          const card = cards[idx];
          const cardRect = card ? card.getBoundingClientRect() : el.getBoundingClientRect();
          const cardCenterX = cardRect.left + cardRect.width / 2;
          const cardCenterY = cardRect.top + cardRect.height / 2;
          const work = studentWorks[idx];

          const cardScale = idx === activeIndexRef.current ? 1.04 : 1;
          const cardWidth = card ? card.offsetWidth * cardScale : topWidth;
          const cardHeight = card ? card.offsetHeight * cardScale : topHeight;
          const stackScale = cardWidth > 0 ? Math.min(topWidth / cardWidth, topHeight / cardHeight) : 1;

          // Flush horizontal alignment and subtle vertical paper-edge steps
          const paperOffsetX = 0;
          const paperOffsetY = -idx * 3.5;

          const dx = stackCenterX + paperOffsetX - cardCenterX;
          const dy = stackCenterY + paperOffsetY - cardCenterY;
          const rad = (-work.rotation * Math.PI) / 180;
          const cos = Math.cos(rad);
          const sin = Math.sin(rad);
          const fromX = (dx * cos - dy * sin) / cardScale;
          const fromY = (dx * sin + dy * cos) / cardScale;

          return {
            fromX,
            fromY,
            fromRotation: -work.rotation,
            fromScale: stackScale,
          };
        });
      };

      const offsets = measureStackOffsets();

      const applyStackedPose = () => {
        setIsSpreadState(false);
        entrances.forEach((el, idx) => {
          const vec = offsets[idx];
          if (!vec) return;
          gsap.set(el, {
            x: vec.fromX,
            y: vec.fromY,
            rotation: vec.fromRotation,
            scale: vec.fromScale,
            opacity: 1,
          });
        });
        cards.forEach((card, idx) => {
          gsap.set(card, { rotation: studentWorks[idx].rotation, scale: 1, zIndex: 10 + idx });
        });
      };

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          horizontal: opts.horizontal,
          start: opts.start,
          end: opts.end,
          scrub: opts.scrub,
          pin: opts.pin,
          pinSpacing: opts.pin,
          anticipatePin: opts.pin ? 1 : 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const prevSpread = progressRef.current >= 0.72;
            const isSpread = self.progress >= 0.72;
            progressRef.current = self.progress;

            if (prevSpread !== isSpread) {
              setIsSpreadState(isSpread);
              cards.forEach((card, idx) => {
                const work = studentWorks[idx];
                const finalZ = idx === activeIndexRef.current ? 25 : work.pos.zIndex;
                const stackZ = 10 + idx;
                gsap.set(card, {
                  rotation: work.rotation,
                  scale: isSpread && idx === activeIndexRef.current ? 1.04 : 1,
                  zIndex: isSpread ? finalZ : stackZ,
                });
              });
            }
          },
          onRefresh: (self) => {
            const fresh = measureStackOffsets();
            fresh.forEach((v, i) => {
              offsets[i] = v;
            });
            if (self.progress <= 0.001) {
              applyStackedPose();
            }
          },
        },
      });

      RELEASE_SCHEDULE.forEach(({ idx, start, duration }) => {
        const entranceEl = entrances[idx];
        const vec = offsets[idx];
        if (!entranceEl || !vec) return;

        masterTl.fromTo(
          entranceEl,
          {
            x: () => offsets[idx].fromX,
            y: () => offsets[idx].fromY,
            rotation: () => offsets[idx].fromRotation,
            scale: () => offsets[idx].fromScale,
            opacity: 1,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration,
            ease: "power2.out",
            immediateRender: true,
          },
          start,
        );
      });

      applyStackedPose();
    };

    // Desktop & Landscape Tablet: Horizontal ScrollTrigger Stack-to-Spread with Pinning
    mm.add("(min-width: 701px) and (orientation: landscape), (min-width: 1101px)", () => {
      const isTablet = window.matchMedia("(max-width: 1080px)").matches;
      setupStackToSpread({
        horizontal: true,
        start: "left left",
        end: isTablet ? "+=850" : "+=1200",
        scrub: 0.8,
        pin: true,
        stackAxis: "left",
      });
    });

    // Mobile & Portrait: Native CSS sticky 100svh frame inside 210svh section + scrubbed vertical Stack-to-Spread
    mm.add("(max-width: 700px), (max-width: 1100px) and (orientation: portrait)", () => {
      setupStackToSpread({
        horizontal: false,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        pin: false,
        stackAxis: "top",
      });
    });

    const handleLoadRefresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoadRefresh);

    return () => {
      window.removeEventListener("load", handleLoadRefresh);
      mm.revert();
    };
  }, []);

  function handleHoverStart(idx: number) {
    if (window.matchMedia("(max-width: 700px)").matches) return;
    if (progressRef.current < 0.85) return;
    const card = cardRefs.current[idx];
    if (!card) return;
    gsap.to(card, {
      rotation: 0,
      scale: 1.07,
      zIndex: 40,
      duration: 0.35,
      ease: "power3.out",
    });
  }

  function handleHoverEnd(idx: number) {
    if (window.matchMedia("(max-width: 700px)").matches) return;
    const card = cardRefs.current[idx];
    if (!card) return;
    const work = studentWorks[idx];
    const isSpread = progressRef.current >= 0.72;
    const isSelected = idx === activeIndexRef.current;
    gsap.to(card, {
      rotation: work.rotation,
      scale: isSpread && isSelected ? 1.04 : 1,
      zIndex: isSpread ? (isSelected ? 25 : work.pos.zIndex) : 10 + idx,
      duration: 0.4,
      ease: "power3.out",
    });
  }

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 700px)").matches) return;
    if (progressRef.current < 0.85) return;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const rect = sectionEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    parallaxRefs.current.forEach((el, idx) => {
      if (!el) return;
      const factor = PARALLAX_FACTORS[idx % PARALLAX_FACTORS.length];
      gsap.to(el, {
        x: nx * 14 * factor,
        y: ny * 10 * factor,
        duration: 0.65,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }

  function handleMouseLeave() {
    parallaxRefs.current.forEach((el) => {
      if (!el) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }

  function handlePrev() {
    setActiveIndex((prev) => (prev - 1 + studentWorks.length) % studentWorks.length);
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % studentWorks.length);
  }

  const activeWork = studentWorks[activeIndex];

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className={styles.section}
      data-spread={isSpreadState ? "true" : "false"}
      aria-labelledby="showcase-title"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className={styles.stickyFrame}>
        {/* Minimal Unobtrusive Header */}
        <div className={styles.header}>
          <h2 id="showcase-title" className={styles.heading}>
            Work that speaks<span className={styles.period}>.</span>
          </h2>
        </div>

        {/* Interactive Stack-to-Spread Collage */}
        <div ref={stageRef} className={styles.collageStage}>
          {studentWorks.map((work, idx) => (
            <ShowcaseCard
              key={work.id}
              work={work}
              isActive={idx === activeIndex}
              cardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
              entranceRef={(el) => {
                entranceRefs.current[idx] = el;
              }}
              floatRef={(el) => {
                floatRefs.current[idx] = el;
              }}
              parallaxRef={(el) => {
                parallaxRefs.current[idx] = el;
              }}
              onHoverStart={() => handleHoverStart(idx)}
              onHoverEnd={() => handleHoverEnd(idx)}
              onOpenModal={() => {
                setActiveIndex(idx);
                dialogRef.current?.showModal();
              }}
            />
          ))}
        </div>
      </div>

      {/* Minimal Fullscreen Preview Modal */}
      <ShowcaseModal
        dialogRef={dialogRef}
        work={activeWork}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
