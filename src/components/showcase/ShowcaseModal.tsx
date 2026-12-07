"use client";

import Image from "next/image";
import type { RefObject } from "react";
import type { StudentWork } from "./studentWorks";
import styles from "./StudentShowcase.module.css";

interface ShowcaseModalProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  work: StudentWork;
  onPrev: () => void;
  onNext: () => void;
}

export default function ShowcaseModal({
  dialogRef,
  work,
  onPrev,
  onNext,
}: ShowcaseModalProps) {
  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="showcase-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className={styles.modalShell}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={() => dialogRef.current?.close()}
          aria-label="Close artwork preview"
        >
          ×
        </button>

        <div className={styles.modalArtworkWrap}>
          <div className={styles.modalArtworkFrame} data-format={work.format}>
            <Image
              src={work.image}
              alt={`${work.title} — ${work.discipline} by ${work.student}`}
              fill
              sizes="(max-width: 768px) 90vw, 62vw"
              className={styles.modalImg}
            />
          </div>
        </div>

        <div className={styles.modalFooter}>
          <div className={styles.modalInfo}>
            <span className={styles.modalCourse}>
              {work.discipline} · {work.course}
            </span>
            <h3 id="showcase-modal-title" className={styles.modalTitle}>
              {work.title}
            </h3>
            <p className={styles.modalStudent}>By {work.student}</p>
          </div>

          <div className={styles.modalNav}>
            <button
              type="button"
              className={styles.modalNavBtn}
              onClick={onPrev}
              aria-label="Previous artwork"
            >
              ← Prev
            </button>
            <button
              type="button"
              className={styles.modalNavBtn}
              onClick={onNext}
              aria-label="Next artwork"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
