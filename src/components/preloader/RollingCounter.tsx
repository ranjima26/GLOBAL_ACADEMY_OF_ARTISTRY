"use client";

import styles from "./Preloader.module.css";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface DigitColumnProps {
  digit: number;
  rolling: boolean;
}

function DigitColumn({ digit, rolling }: DigitColumnProps) {
  return (
    <span className={styles.digitWindow} data-rolling={rolling}>
      <span
        className={styles.digitTrack}
        style={{ transform: `translate3d(0, -${digit * 10}%, 0)` }}
      >
        {DIGITS.map((num) => (
          <span key={num} className={styles.digitCell}>
            {num}
          </span>
        ))}
      </span>
    </span>
  );
}

interface RollingCounterProps {
  value: number;
}

export default function RollingCounter({ value }: RollingCounterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const padded = String(clamped).padStart(3, "0");
  const hundreds = Number(padded[0]);
  const tens = Number(padded[1]);
  const ones = Number(padded[2]);
  const isRolling = clamped > 0 && clamped < 100;

  return (
    <div className={styles.counter} aria-hidden="true">
      <DigitColumn digit={hundreds} rolling={isRolling} />
      <DigitColumn digit={tens} rolling={isRolling} />
      <DigitColumn digit={ones} rolling={isRolling} />
      <span className={styles.percentSign}>%</span>
    </div>
  );
}
