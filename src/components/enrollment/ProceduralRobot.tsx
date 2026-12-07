"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import type { RobotBodyAnimation, RobotExpression } from "@/types/robot";
import RobotFace from "./RobotFace";

interface ProceduralRobotProps {
  animation: RobotBodyAnimation;
  expression: RobotExpression;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

export default function ProceduralRobot({
  animation,
  expression,
  pointerRef,
  reducedMotion,
}: ProceduralRobotProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const antennaRef = useRef<THREE.Group>(null);
  const thrusterRef = useRef<THREE.Mesh>(null);

  const leftHandRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);

  const logoTexture = useTexture("/gaa_logo_mark.png", (loaded) => {
    const tex = Array.isArray(loaded) ? loaded[0] : loaded;
    tex.colorSpace = THREE.SRGBColorSpace;
  });

  const materials = useMemo(() => {
    return {
      whiteBody: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.16,
        metalness: 0.08,
      }),
      visorRim: new THREE.MeshStandardMaterial({
        color: "#0994c6",
        emissive: "#0994c6",
        emissiveIntensity: 0.25,
        roughness: 0.25,
      }),
      visorFrame: new THREE.MeshStandardMaterial({
        color: "#071320",
        roughness: 0.15,
        metalness: 0.35,
      }),
      blueAccent: new THREE.MeshStandardMaterial({
        color: "#0ea5e9",
        roughness: 0.25,
        metalness: 0.18,
      }),
      darkNavy: new THREE.MeshStandardMaterial({
        color: "#0f172a",
        roughness: 0.35,
        metalness: 0.3,
      }),
      yellowGlow: new THREE.MeshStandardMaterial({
        color: "#ffc12b",
        emissive: "#ffb800",
        emissiveIntensity: 1.2,
        roughness: 0.2,
      }),
      thrusterBeam: new THREE.MeshBasicMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
      thrusterRing: new THREE.MeshBasicMaterial({
        color: "#7dd3fc",
        transparent: true,
        opacity: 0.65,
      }),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    // Gentle floating hover
    const floatY = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.065;
    const breathRot = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.04;

    if (rootRef.current) {
      const targetY =
        animation === "celebrate" && !reducedMotion
          ? floatY + Math.abs(Math.sin(t * 5.2)) * 0.12
          : animation === "sleeping"
            ? -0.08
            : floatY;
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetY, 6, dt);
    }

    // Thruster pulse
    if (thrusterRef.current && !reducedMotion) {
      const s = 0.94 + Math.sin(t * 7) * 0.08;
      thrusterRef.current.scale.set(s, 1, s);
    }

    // Torso subtle lean
    if (torsoRef.current) {
      let torsoRx = 0;
      let torsoRy = breathRot;
      if (animation === "openArms") torsoRx = -0.06;
      else if (animation === "thinking") torsoRx = 0.06;
      else if (animation === "concerned") torsoRx = 0.08;
      else if (animation === "pointRight") torsoRy = 0.2;
      else if (animation === "pointFloating") torsoRy = -0.15;
      else if (animation === "sleeping") torsoRx = 0.1;

      torsoRef.current.rotation.x = THREE.MathUtils.damp(torsoRef.current.rotation.x, torsoRx, 7, dt);
      torsoRef.current.rotation.y = THREE.MathUtils.damp(torsoRef.current.rotation.y, torsoRy, 7, dt);
    }

    // Head rotation (expression + cursor tracking clamped to ±15° H, ±8° V)
    if (headRef.current) {
      const maxYaw = THREE.MathUtils.degToRad(15);
      const maxPitch = THREE.MathUtils.degToRad(8);
      const cursorYaw = reducedMotion ? 0 : THREE.MathUtils.clamp(pointerRef.current.x * maxYaw, -maxYaw, maxYaw);
      const cursorPitch = reducedMotion ? 0 : THREE.MathUtils.clamp(-pointerRef.current.y * maxPitch, -maxPitch, maxPitch);

      let poseYaw = 0;
      let posePitch = 0;
      let poseRoll = 0;

      if (animation === "headTilt") {
        poseRoll = 0.16;
        posePitch = -0.05;
      } else if (animation === "nod" && !reducedMotion) {
        posePitch = Math.sin(t * 7.5) * 0.14;
      } else if (animation === "thinking") {
        posePitch = -0.12;
        poseRoll = -0.11;
      } else if (animation === "concerned") {
        posePitch = 0.1;
        poseRoll = 0.12;
      } else if (animation === "pointRight") {
        poseYaw = 0.22;
      } else if (animation === "sleeping") {
        posePitch = 0.22;
      } else if (!reducedMotion) {
        poseRoll = Math.sin(t * 0.9) * 0.03;
      }

      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, cursorYaw + poseYaw, 7, dt);
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, cursorPitch + posePitch, 7, dt);
      headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z, poseRoll, 7, dt);
    }

    // Antenna wobble
    if (antennaRef.current && !reducedMotion) {
      const antZ = Math.sin(t * 3.1) * 0.08 + (animation === "celebrate" ? Math.sin(t * 10) * 0.14 : 0);
      antennaRef.current.rotation.z = THREE.MathUtils.damp(antennaRef.current.rotation.z, antZ, 8, dt);
    }

    // Floating detached hands (Artie-style!)
    let lx = -0.58;
    let ly = 0.02 + (reducedMotion ? 0 : Math.sin(t * 2.1 + 0.5) * 0.035);
    let lz = 0.1;
    let lrz = 0.1;

    let rx = 0.58;
    let ry = 0.02 + (reducedMotion ? 0 : Math.cos(t * 2.1) * 0.035);
    let rz = 0.1;
    let rrz = -0.1;

    switch (animation) {
      case "wave":
        lx = -0.68;
        ly = 0.34;
        lrz = reducedMotion ? 0.3 : 0.3 + Math.sin(t * 9) * 0.32;
        break;
      case "pointChest":
        rx = 0.22;
        ry = 0.06;
        rz = 0.36;
        rrz = 0.45;
        break;
      case "openArms":
        lx = -0.76;
        ly = 0.14;
        lz = 0.24;
        rx = 0.76;
        ry = 0.14;
        rz = 0.24;
        break;
      case "pointFloating":
        lx = -0.74;
        ly = 0.28;
        lrz = 0.4;
        break;
      case "pointRight":
        rx = 0.82;
        ry = 0.12;
        rz = 0.22;
        rrz = -0.5;
        break;
      case "thumbsUp":
        lx = -0.66;
        ly = 0.22;
        lz = 0.28;
        break;
      case "thinking":
        rx = 0.28;
        ry = 0.36;
        rz = 0.38;
        break;
      case "celebrate":
        lx = -0.68;
        ly = 0.46 + (reducedMotion ? 0 : Math.sin(t * 8) * 0.06);
        rx = 0.68;
        ry = 0.46 + (reducedMotion ? 0 : Math.cos(t * 8) * 0.06);
        lrz = 0.35;
        rrz = -0.35;
        break;
      case "concerned":
        lx = -0.48;
        ly = -0.06;
        rx = 0.48;
        ry = -0.06;
        break;
      case "sleeping":
        lx = -0.46;
        ly = -0.14;
        rx = 0.46;
        ry = -0.14;
        break;
    }

    if (leftHandRef.current) {
      leftHandRef.current.position.x = THREE.MathUtils.damp(leftHandRef.current.position.x, lx, 8, dt);
      leftHandRef.current.position.y = THREE.MathUtils.damp(leftHandRef.current.position.y, ly, 8, dt);
      leftHandRef.current.position.z = THREE.MathUtils.damp(leftHandRef.current.position.z, lz, 8, dt);
      leftHandRef.current.rotation.z = THREE.MathUtils.damp(leftHandRef.current.rotation.z, lrz, 8, dt);
    }

    if (rightHandRef.current) {
      rightHandRef.current.position.x = THREE.MathUtils.damp(rightHandRef.current.position.x, rx, 8, dt);
      rightHandRef.current.position.y = THREE.MathUtils.damp(rightHandRef.current.position.y, ry, 8, dt);
      rightHandRef.current.position.z = THREE.MathUtils.damp(rightHandRef.current.position.z, rz, 8, dt);
      rightHandRef.current.rotation.z = THREE.MathUtils.damp(rightHandRef.current.rotation.z, rrz, 8, dt);
    }
  });

  // Compact tiny floating scale (0.82) matching the reference mascot proportions
  return (
    <group ref={rootRef} position={[0, -0.08, 0]} scale={0.82}>
      <group ref={torsoRef}>
        {/* Tapered Floating Pod Torso */}
        <mesh position={[0, -0.06, 0]} material={materials.whiteBody} castShadow>
          <cylinderGeometry args={[0.34, 0.21, 0.56, 28]} />
        </mesh>
        {/* Soft rounded shoulder cap */}
        <mesh position={[0, 0.2, 0]} scale={[1, 0.35, 0.78]} material={materials.whiteBody}>
          <sphereGeometry args={[0.34, 24, 16]} />
        </mesh>

        {/* Dark Navy & Glowing Core Chest Ring + Original GAA Logo */}
        <group position={[0, 0.0, 0.275]}>
          <mesh material={materials.darkNavy}>
            <circleGeometry args={[0.135, 28]} />
          </mesh>
          <mesh position={[0, 0, 0.004]} material={materials.visorRim}>
            <ringGeometry args={[0.105, 0.13, 28]} />
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshBasicMaterial map={logoTexture} transparent toneMapped={false} />
          </mesh>
        </group>

        {/* Bottom Hover Thruster Cone + Glowing Ring */}
        <group position={[0, -0.44, 0]}>
          <mesh ref={thrusterRef} material={materials.thrusterBeam}>
            <coneGeometry args={[0.17, 0.3, 24, 1, true]} />
          </mesh>
          <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.thrusterRing}>
            <torusGeometry args={[0.09, 0.014, 10, 24]} />
          </mesh>
        </group>

        {/* Oversized Cute Rounded Head */}
        <group ref={headRef} position={[0, 0.62, 0]}>
          <RoundedBox args={[1.04, 0.74, 0.66]} radius={0.32} smoothness={6} material={materials.whiteBody} castShadow />

          {/* Cyan-Rimmed Black Curved Digital Visor */}
          <RoundedBox
            args={[0.84, 0.52, 0.12]}
            radius={0.18}
            smoothness={5}
            position={[0, 0.01, 0.285]}
            material={materials.visorRim}
          />
          <RoundedBox
            args={[0.8, 0.48, 0.13]}
            radius={0.16}
            smoothness={5}
            position={[0, 0.01, 0.295]}
            material={materials.visorFrame}
          />

          {/* Digital Face Screen */}
          <group position={[0, -0.01, -0.005]}>
            <RobotFace expression={expression} pointerRef={pointerRef} reducedMotion={reducedMotion} />
          </group>

          {/* Blue Headphone-Style Ear Capsules */}
          <group position={[-0.53, 0.01, 0]}>
            <RoundedBox args={[0.1, 0.26, 0.18]} radius={0.045} material={materials.darkNavy} />
            <RoundedBox args={[0.07, 0.21, 0.13]} radius={0.035} position={[-0.025, 0, 0]} material={materials.blueAccent} />
          </group>
          <group position={[0.53, 0.01, 0]}>
            <RoundedBox args={[0.1, 0.26, 0.18]} radius={0.045} material={materials.darkNavy} />
            <RoundedBox args={[0.07, 0.21, 0.13]} radius={0.035} position={[0.025, 0, 0]} material={materials.blueAccent} />
          </group>

          {/* Antenna with Dark-Rimmed Glowing Yellow Orb */}
          <group ref={antennaRef} position={[0, 0.37, -0.02]}>
            <mesh position={[0, 0.11, 0]} material={materials.darkNavy}>
              <cylinderGeometry args={[0.018, 0.022, 0.22, 12]} />
            </mesh>
            <mesh position={[0, 0.24, 0]} material={materials.darkNavy}>
              <sphereGeometry args={[0.082, 18, 18]} />
            </mesh>
            <mesh position={[0, 0.24, 0.012]} material={materials.yellowGlow}>
              <sphereGeometry args={[0.068, 18, 18]} />
            </mesh>
          </group>
        </group>

        {/* Left Floating Rounded Hand */}
        <group ref={leftHandRef} position={[-0.58, 0.02, 0.1]}>
          <RoundedBox args={[0.16, 0.18, 0.14]} radius={0.07} smoothness={4} material={materials.whiteBody} castShadow />
          <mesh position={[0.04, -0.03, 0.06]} material={materials.blueAccent}>
            <sphereGeometry args={[0.028, 12, 12]} />
          </mesh>
        </group>

        {/* Right Floating Rounded Hand Holding Stylus / Wand */}
        <group ref={rightHandRef} position={[0.58, 0.02, 0.1]}>
          <RoundedBox args={[0.16, 0.18, 0.14]} radius={0.07} smoothness={4} material={materials.whiteBody} castShadow />
          {/* Stylus / Creative Wand */}
          <group position={[0.04, 0.08, 0.05]} rotation={[0.15, 0, -0.32]}>
            <mesh material={materials.darkNavy}>
              <cylinderGeometry args={[0.02, 0.022, 0.42, 12]} />
            </mesh>
            <mesh position={[0, 0.22, 0]} material={materials.yellowGlow}>
              <sphereGeometry args={[0.034, 14, 14]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
