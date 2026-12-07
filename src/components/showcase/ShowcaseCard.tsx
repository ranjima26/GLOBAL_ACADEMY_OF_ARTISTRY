"use client";

import Image from "next/image";
import type { StudentWork } from "./studentWorks";
import styles from "./StudentShowcase.module.css";

interface ShowcaseCardProps {
  work: StudentWork;
  isActive: boolean;
  cardRef: (el: HTMLDivElement | null) => void;
  entranceRef: (el: HTMLDivElement | null) => void;
  floatRef: (el: HTMLDivElement | null) => void;
  parallaxRef: (el: HTMLDivElement | null) => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onOpenModal: () => void;
}

export default function ShowcaseCard({
  work,
  isActive,
  cardRef,
  entranceRef,
  floatRef,
  parallaxRef,
  onHoverStart,
  onHoverEnd,
  onOpenModal,
}: ShowcaseCardProps) {
  return (
    <div
      ref={cardRef}
      className={styles.cardWrap}
      data-format={work.format}
      data-active={isActive ? "true" : "false"}
      data-tablet={work.showOnTablet ? "true" : "false"}
      style={{
        left: work.pos.left,
        top: work.pos.top,
        width: work.pos.width,
        zIndex: isActive ? 25 : work.pos.zIndex,
      }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      <div ref={entranceRef} className={styles.entranceInner}>
        <div ref={floatRef} className={styles.floatInner}>
        <div ref={parallaxRef} className={styles.parallaxInner}>
          <button
            type="button"
            className={styles.polaroid}
            data-active={isActive ? "true" : "false"}
            data-cursor="View"
            onClick={onOpenModal}
            aria-label={`View ${work.title} by ${work.student} (${work.course})`}
          >
            <span className={styles.imageBox} data-format={work.format}>
              <Image
                src={work.image}
                alt={`${work.title} — ${work.discipline} by ${work.student}`}
                fill
                sizes="(max-width: 700px) 72vw, (max-width: 1100px) 32vw, 310px"
                className={styles.cardImg}
                draggable={false}
              />
            </span>
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
