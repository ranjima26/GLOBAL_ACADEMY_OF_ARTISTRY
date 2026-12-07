"use client";

import Image from "next/image";
import type { StudentWork } from "./studentWorks";
import styles from "./StudentShowcase.module.css";

interface ShowcaseThumbnailsProps {
  works: StudentWork[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function ShowcaseThumbnails({
  works,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
}: ShowcaseThumbnailsProps) {
  const activeWork = works[activeIndex];

  return (
    <div className={styles.dock}>
      <div className={styles.dockCaption}>
        <span className={styles.dockTitle}>{activeWork.shortTitle}</span>
        <span className={styles.dockSub}>{activeWork.student}</span>
        <span className={styles.dockTick} aria-hidden="true" />
      </div>

      <div className={styles.dockControls}>
        <button
          type="button"
          className={styles.navArrowBtn}
          onClick={onPrev}
          aria-label="Previous student artwork"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M10 3.5L5.5 8L10 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={styles.filmstrip} role="tablist" aria-label="Student artwork thumbnails">
          {works.map((work, idx) => (
            <button
              key={work.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Highlight ${work.title} by ${work.student}`}
              className={styles.thumb}
              data-active={activeIndex === idx ? "true" : "false"}
              onClick={() => onSelect(idx)}
            >
              <Image
                src={work.image}
                alt=""
                fill
                sizes="48px"
                className={styles.thumbImg}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.navArrowBtn}
          onClick={onNext}
          aria-label="Next student artwork"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6 3.5L10.5 8L6 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
