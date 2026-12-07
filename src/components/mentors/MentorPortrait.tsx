"use client";

import Image from "next/image";
import type { Mentor } from "./mentors";
import styles from "./MentorsSection.module.css";

export type MentorSlot = "active" | "thumb0" | "thumb1" | "thumb2";

interface MentorPortraitProps {
  mentor: Mentor;
  slot: MentorSlot;
  onSelect: (id: string) => void;
  cardRef: (el: HTMLDivElement | null) => void;
}

export default function MentorPortrait({
  mentor,
  slot,
  onSelect,
  cardRef,
}: MentorPortraitProps) {
  const isActive = slot === "active";

  return (
    <div
      ref={cardRef}
      className={styles.flipItem}
      data-slot={slot}
      data-active={isActive ? "true" : "false"}
    >
      <button
        type="button"
        className={styles.portraitBtn}
        onMouseDown={(e) => {
          e.preventDefault();
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isActive) onSelect(mentor.id);
        }}
        aria-label={
          isActive
            ? `${mentor.name}, ${mentor.designation} (currently selected)`
            : `Select mentor ${mentor.name}, ${mentor.designation}`
        }
        aria-pressed={isActive}
      >
        <Image
          src={mentor.image}
          alt={`${mentor.name} — ${mentor.designation}`}
          fill
          sizes={isActive ? "(max-width: 1100px) 92vw, 340px" : "120px"}
          className={styles.portraitImg}
        />
      </button>

      {!isActive && (
        <div className={styles.thumbHoverMeta} aria-hidden="true">
          <span className={styles.thumbHoverName}>{mentor.name}</span>
          <span className={styles.thumbHoverRole}>{mentor.designation}</span>
        </div>
      )}
    </div>
  );
}
