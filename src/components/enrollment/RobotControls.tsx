"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import styles from "./EnrollmentModal.module.css";

interface RobotControlsProps {
  isPaused: boolean;
  onTogglePause: () => void;
  onReplay: () => void;
}

export default function RobotControls({
  isPaused,
  onTogglePause,
  onReplay,
}: RobotControlsProps) {
  return (
    <div className={styles.robotControls}>
      <span className={styles.buddyBadge}>
        <span className={styles.buddyDot} data-paused={isPaused ? "true" : "false"} aria-hidden="true" />
        ARTIE
      </span>

      <div className={styles.controlButtons}>
        <button
          type="button"
          className={styles.controlBtn}
          onClick={onTogglePause}
          aria-label={isPaused ? "Resume GAA Buddy messages and animations" : "Pause GAA Buddy messages and animations"}
          title={isPaused ? "Resume" : "Pause"}
        >
          {isPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          <span>{isPaused ? "Resume" : "Pause"}</span>
        </button>

        <button
          type="button"
          className={styles.controlBtn}
          onClick={onReplay}
          aria-label="Replay GAA Buddy introduction"
          title="Replay Intro"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Replay</span>
        </button>
      </div>
    </div>
  );
}
