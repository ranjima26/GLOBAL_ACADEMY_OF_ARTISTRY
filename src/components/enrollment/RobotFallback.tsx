"use client";

import type { RobotExpression } from "@/types/robot";
import styles from "./EnrollmentModal.module.css";

interface RobotFallbackProps {
  expression: RobotExpression;
}

export default function RobotFallback({ expression }: RobotFallbackProps) {
  return (
    <div className={styles.fallbackWrap} aria-hidden="true">
      <svg className={styles.fallbackSvg} viewBox="0 0 220 260" fill="none">
        {/* Soft floor shadow */}
        <ellipse cx="110" cy="242" rx="48" ry="8" fill="#cbd5e1" />
        {/* Hover thruster beam */}
        <polygon points="94,205 126,205 110,235" fill="#38BDF8" opacity="0.45" />
        {/* Antenna */}
        <rect x="107" y="20" width="5" height="22" rx="2.5" fill="#0F172A" />
        <circle cx="110" cy="16" r="10" fill="#0F172A" />
        <circle cx="110" cy="16" r="7" fill="#FFC12B" />
        {/* Blue headphone ears */}
        <rect x="34" y="68" width="16" height="36" rx="8" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3" />
        <rect x="170" y="68" width="16" height="36" rx="8" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3" />
        {/* Oversized rounded white head */}
        <rect x="46" y="40" width="128" height="90" rx="38" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
        {/* Cyan-rimmed black visor */}
        <rect x="58" y="54" width="104" height="62" rx="22" fill="#071320" stroke="#0994C6" strokeWidth="3" />
        {/* Cyan eyes */}
        {expression === "happy" ? (
          <>
            <path d="M80 83 Q90 73 100 83" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
            <path d="M120 83 Q130 73 140 83" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : expression === "sleeping" ? (
          <>
            <path d="M80 83 H100" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
            <path d="M120 83 H140" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="90" cy="82" rx="8" ry="10" fill="#38BDF8" />
            <ellipse cx="130" cy="82" rx="8" ry="10" fill="#38BDF8" />
          </>
        )}
        {/* Mouth */}
        <path
          d={expression === "sad" ? "M98 102 Q110 94 122 102" : "M96 96 Q110 105 124 96"}
          stroke="#38BDF8"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Tapered floating torso */}
        <path d="M74 134 H146 L132 206 H88 Z" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
        {/* Chest core */}
        <circle cx="110" cy="168" r="14" fill="#0F172A" stroke="#0994C6" strokeWidth="3" />
        <circle cx="110" cy="168" r="5" fill="#FFC12B" />
        {/* Floating hands + stylus */}
        <circle cx="52" cy="162" r="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
        <circle cx="168" cy="162" r="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
        <line x1="172" y1="164" x2="186" y2="132" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="187" cy="130" r="4.5" fill="#FFC12B" />
      </svg>
    </div>
  );
}
