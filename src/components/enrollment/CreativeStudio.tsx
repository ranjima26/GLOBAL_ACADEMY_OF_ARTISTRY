"use client";

import { ContactShadows, RoundedBox } from "@react-three/drei";

export default function CreativeStudio() {
  return (
    <group>
      {/* Warm Creative Studio Lighting */}
      <ambientLight intensity={0.95} color="#fff7ed" />
      <directionalLight
        position={[3.5, 4.5, 4]}
        intensity={1.35}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-3.5, 2.5, 2]} intensity={0.55} color="#bae6fd" />
      <pointLight position={[1.6, 1.1, 0.8]} intensity={1.1} distance={4.5} color="#ffc12b" />

      {/* Studio Backdrop Plane & Warm Desk */}
      <mesh position={[0, 0.4, -1.6]} receiveShadow>
        <planeGeometry args={[10, 7]} />
        <meshStandardMaterial color="#efeae0" roughness={0.95} />
      </mesh>

      {/* Studio Floor / Desk Surface */}
      <mesh position={[0, -0.92, -0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color="#e4ddd0" roughness={0.85} />
      </mesh>

      {/* Subtle Grounded Contact Shadow */}
      <ContactShadows
        position={[0, -0.91, 0]}
        opacity={0.35}
        scale={3.6}
        blur={2.2}
        far={2}
        color="#1e293b"
      />

      {/* Left Background Workstation Monitor */}
      <group position={[-1.45, -0.25, -0.95]} rotation={[0, 0.35, 0]}>
        <RoundedBox args={[0.92, 0.58, 0.05]} radius={0.03} position={[0, 0.48, 0]}>
          <meshStandardMaterial color="#1e293b" roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.48, 0.028]}>
          <planeGeometry args={[0.82, 0.48]} />
          <meshBasicMaterial color="#0994c6" />
        </mesh>
        {/* Stand */}
        <mesh position={[0, 0.14, -0.02]}>
          <cylinderGeometry args={[0.03, 0.04, 0.28, 12]} />
          <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.3, 0.03, 0.2]} radius={0.01} position={[0, 0, 0]}>
          <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.3} />
        </RoundedBox>
      </group>

      {/* Right Background Warm Desk Lamp & Bookshelf Props */}
      <group position={[1.4, -0.5, -0.85]} rotation={[0, -0.35, 0]}>
        {/* Lamp Base & Arm */}
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.05, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.05, -0.04]} rotation={[0.15, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.65, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.28, 0.08]} rotation={[0.6, 0, 0]}>
          <coneGeometry args={[0.16, 0.22, 16]} />
          <meshStandardMaterial color="#ffc12b" roughness={0.35} />
        </mesh>
      </group>

      {/* Small Indoor Plant */}
      <group position={[1.25, -0.72, -0.45]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.11, 0.08, 0.2, 14]} />
          <meshStandardMaterial color="#d97757" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <dodecahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#73bd5e" roughness={0.7} />
        </mesh>
        <mesh position={[-0.08, 0.14, 0.04]}>
          <dodecahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#60be54" roughness={0.7} />
        </mesh>
      </group>

      {/* Floating Shelf & Creative Books / Geometric Primitives */}
      <group position={[-1.1, 0.95, -1.45]}>
        <RoundedBox args={[1.1, 0.05, 0.28]} radius={0.015}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </RoundedBox>
        <mesh position={[-0.3, 0.16, 0]}>
          <boxGeometry args={[0.1, 0.26, 0.18]} />
          <meshStandardMaterial color="#ffc12b" roughness={0.6} />
        </mesh>
        <mesh position={[-0.18, 0.18, 0]}>
          <boxGeometry args={[0.09, 0.3, 0.18]} />
          <meshStandardMaterial color="#0994c6" roughness={0.6} />
        </mesh>
        <mesh position={[0.25, 0.14, 0]} rotation={[0.4, 0.5, 0.2]}>
          <octahedronGeometry args={[0.11]} />
          <meshStandardMaterial color="#73bd5e" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}
