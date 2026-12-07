"use client";

import styles from "./MentorsSection.module.css";

interface MentorNavigationProps {
  onNext: () => void;
  nextMentorName: string;
  disabled?: boolean;
}

export default function MentorNavigation({
  onNext,
  nextMentorName,
  disabled = false,
}: MentorNavigationProps) {
  return (
    <div className={styles.navRow}>
      <button
        type="button"
        className={styles.nextButton}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onNext}
        disabled={disabled}
        aria-label={`Next mentor: ${nextMentorName}`}
      >
        <svg
          className={styles.nextArrow}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
