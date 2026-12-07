"use client";

import type { RobotBodyAnimation, RobotExpression } from "@/types/robot";
import ProceduralRobot from "./ProceduralRobot";

/**
 * GAABuddyModel
 * -------------
 * Abstraction layer for GAA Buddy's 3D character mesh & skeletal animations.
 * Currently renders the procedural 3D robot (`ProceduralRobot`) with full
 * articulated limbs, digital face screen, and GAA chest logo.
 *
 * To swap in a custom rigged Blender GLB model (`public/models/gaa-buddy.glb`):
 * 1. Place the GLB file at `public/models/gaa-buddy.glb` with named clips:
 *    Idle, Wave, Blink, Talk, HeadTilt, PointRight, PointUp, Nod, Thinking,
 *    ThumbsUp, Celebrate, Sad, ReturnToIdle.
 * 2. Load it here with `useGLTF('/models/gaa-buddy.glb')` and `useAnimations(animations, groupRef)`
 *    and cross-fade clips based on the `animation` prop.
 */
interface GAABuddyModelProps {
  animation: RobotBodyAnimation;
  expression: RobotExpression;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

export default function GAABuddyModel(props: GAABuddyModelProps) {
  return <ProceduralRobot {...props} />;
}
