"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { FloatingObjectType } from "@/types/robot";

interface FloatingCreativeObjectsProps {
  objects: FloatingObjectType[];
  reducedMotion: boolean;
}

const SLOTS: [number, number, number][] = [
  [-1.08, 0.52, 0.25],
  [1.08, 0.58, 0.25],
  [-1.05, -0.08, 0.3],
  [1.05, -0.04, 0.3],
];

function CreativeObjectMesh({ type }: { type: FloatingObjectType }) {
  switch (type) {
    case "cube":
      return (
        <RoundedBox args={[0.26, 0.26, 0.26]} radius={0.04} smoothness={4}>
          <meshStandardMaterial color="#0994c6" roughness={0.25} metalness={0.2} />
        </RoundedBox>
      );
    case "clapperboard":
      return (
        <group>
          <RoundedBox args={[0.32, 0.24, 0.05]} radius={0.02}>
            <meshStandardMaterial color="#111111" roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.32, 0.06, 0.055]} />
            <meshStandardMaterial color="#ffc12b" roughness={0.3} />
          </mesh>
        </group>
      );
    case "palette":
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[-0.07, 0.05, 0.03]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#ffc12b" />
          </mesh>
          <mesh position={[0.06, 0.06, 0.03]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#0994c6" />
          </mesh>
          <mesh position={[0.02, -0.06, 0.03]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#73bd5e" />
          </mesh>
        </group>
      );
    case "uiCard":
      return (
        <group>
          <RoundedBox args={[0.32, 0.22, 0.035]} radius={0.025}>
            <meshStandardMaterial color="#ffffff" roughness={0.25} />
          </RoundedBox>
          <mesh position={[-0.07, 0.04, 0.022]}>
            <planeGeometry args={[0.12, 0.08]} />
            <meshBasicMaterial color="#0994c6" />
          </mesh>
          <mesh position={[0.07, -0.04, 0.022]}>
            <planeGeometry args={[0.12, 0.05]} />
            <meshBasicMaterial color="#ffc12b" />
          </mesh>
        </group>
      );
    case "chart":
      return (
        <group>
          <mesh position={[-0.09, -0.03, 0]}>
            <boxGeometry args={[0.06, 0.14, 0.06]} />
            <meshStandardMaterial color="#73bd5e" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.06, 0.24, 0.06]} />
            <meshStandardMaterial color="#0994c6" roughness={0.3} />
          </mesh>
          <mesh position={[0.09, 0.06, 0]}>
            <boxGeometry args={[0.06, 0.32, 0.06]} />
            <meshStandardMaterial color="#ffc12b" roughness={0.3} />
          </mesh>
        </group>
      );
    case "cursor":
      return (
        <mesh rotation={[0, 0, 0.4]}>
          <coneGeometry args={[0.11, 0.26, 4]} />
          <meshStandardMaterial color="#111111" roughness={0.25} />
        </mesh>
      );
    case "pencil":
      return (
        <group rotation={[0, 0, -0.5]}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.3, 8]} />
            <meshStandardMaterial color="#ffc12b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <coneGeometry args={[0.035, 0.08, 8]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
        </group>
      );
    case "sparkle":
    default:
      return (
        <mesh>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#ffc12b"
            emissive="#ffb800"
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
      );
  }
}

function FloatingSlot({
  type,
  position,
  index,
  reducedMotion,
}: {
  type: FloatingObjectType;
  position: [number, number, number];
  index: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.01);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime + index * 1.4;

    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 9, dt);
    ref.current.scale.setScalar(scaleRef.current);

    if (!reducedMotion) {
      ref.current.position.y = position[1] + Math.sin(t * 2.1) * 0.07;
      ref.current.rotation.y = t * 0.8;
      ref.current.rotation.x = Math.sin(t * 1.2) * 0.15;
    }
  });

  return (
    <group ref={ref} position={position} scale={0.01}>
      <CreativeObjectMesh type={type} />
    </group>
  );
}

export default function FloatingCreativeObjects({
  objects,
  reducedMotion,
}: FloatingCreativeObjectsProps) {
  return (
    <group>
      {objects.slice(0, SLOTS.length).map((obj, idx) => (
        <FloatingSlot
          key={`${obj}-${idx}`}
          type={obj}
          position={SLOTS[idx]}
          index={idx}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}
