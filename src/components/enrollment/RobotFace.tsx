"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { RobotExpression } from "@/types/robot";

interface RobotFaceProps {
  expression: RobotExpression;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

export default function RobotFace({
  expression,
  pointerRef,
  reducedMotion,
}: RobotFaceProps) {
  const meshMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    canvasRef.current = c;
    textureRef.current = tex;
    if (meshMatRef.current) {
      meshMatRef.current.map = tex;
      meshMatRef.current.needsUpdate = true;
    }
    return () => {
      tex.dispose();
      canvasRef.current = null;
      textureRef.current = null;
    };
  }, []);

  const blinkRef = useRef({
    nextBlink: 2.5,
    closing: false,
    progress: 0,
  });
  const gazeRef = useRef({ x: 0, y: 0 });
  const mouthOpenRef = useRef(0);

  useFrame((state, delta) => {
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !texture) return;

    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    // Smooth eye gaze interpolation toward cursor
    const targetGazeX = reducedMotion ? 0 : pointerRef.current.x * 16;
    const targetGazeY = reducedMotion ? 0 : -pointerRef.current.y * 9;
    gazeRef.current.x = THREE.MathUtils.damp(gazeRef.current.x, targetGazeX, 8, dt);
    gazeRef.current.y = THREE.MathUtils.damp(gazeRef.current.y, targetGazeY, 8, dt);

    // Random blink every 3–6 seconds
    const b = blinkRef.current;
    if (!reducedMotion && expression !== "sleeping" && expression !== "happy") {
      if (t >= b.nextBlink && !b.closing) {
        b.closing = true;
        b.progress = 0;
      }
      if (b.closing) {
        b.progress += dt * 11;
        if (b.progress >= Math.PI) {
          b.closing = false;
          b.progress = 0;
          b.nextBlink = t + 3 + Math.random() * 3;
        }
      }
    } else {
      b.closing = false;
      b.progress = 0;
    }
    const blinkScale = b.closing ? Math.max(0.08, 1 - Math.sin(b.progress)) : 1;

    // Talking mouth animation
    const targetMouth =
      expression === "talking" && !reducedMotion
        ? 0.35 + Math.abs(Math.sin(t * 14)) * 0.65
        : expression === "excited" || expression === "celebrating"
          ? 0.55
          : 0;
    mouthOpenRef.current = THREE.MathUtils.damp(mouthOpenRef.current, targetMouth, 16, dt);

    // Clear dark curved visor screen
    ctx.fillStyle = "#06111c";
    ctx.fillRect(0, 0, 512, 256);

    // Subtle visor ambient cyan glow
    const grad = ctx.createRadialGradient(256, 128, 20, 256, 128, 220);
    grad.addColorStop(0, "rgba(34, 211, 238, 0.14)");
    grad.addColorStop(1, "rgba(6, 17, 28, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    const gx = gazeRef.current.x;
    const gy = gazeRef.current.y + (expression === "thinking" ? -14 : expression === "sad" ? 10 : 0);

    ctx.save();
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const drawRoundedEye = (cx: number, cy: number, rx: number, ry: number) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, Math.max(2.5, ry * blinkScale), 0, 0, Math.PI * 2);
      ctx.fill();
      // Tiny highlight dot
      if (blinkScale > 0.45) {
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(cx - rx * 0.25, cy - ry * 0.28, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
      }
    };

    const drawHappyArcEye = (cx: number, cy: number) => {
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 26, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    };

    const drawStarEye = (cx: number, cy: number, size: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? size : size * 0.42;
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    const leftX = 168 + gx;
    const rightX = 344 + gx;
    const eyeY = 104 + gy;

    switch (expression) {
      case "happy":
        drawHappyArcEye(leftX, eyeY);
        drawHappyArcEye(rightX, eyeY);
        break;
      case "celebrating":
        drawStarEye(leftX, eyeY, 26);
        drawStarEye(rightX, eyeY, 26);
        break;
      case "excited":
        drawRoundedEye(leftX, eyeY, 25, 34);
        drawRoundedEye(rightX, eyeY, 25, 34);
        break;
      case "curious":
        drawRoundedEye(leftX, eyeY - 4, 24, 32);
        drawRoundedEye(rightX, eyeY + 4, 18, 22);
        break;
      case "sleeping":
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(leftX - 24, eyeY + 6);
        ctx.quadraticCurveTo(leftX, eyeY + 16, leftX + 24, eyeY + 6);
        ctx.moveTo(rightX - 24, eyeY + 6);
        ctx.quadraticCurveTo(rightX, eyeY + 16, rightX + 24, eyeY + 6);
        ctx.stroke();
        break;
      case "sad":
        drawRoundedEye(leftX, eyeY, 20, 22);
        drawRoundedEye(rightX, eyeY, 20, 22);
        break;
      default:
        drawRoundedEye(leftX, eyeY, 22, 30);
        drawRoundedEye(rightX, eyeY, 22, 30);
        break;
    }

    // Mouth
    const mouthX = 256 + gx * 0.4;
    const mouthY = 172 + gy * 0.35;
    ctx.lineWidth = 8;

    if (expression === "sad") {
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 20, 22, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    } else if (expression === "sleeping") {
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (mouthOpenRef.current > 0.12) {
      const h = 8 + mouthOpenRef.current * 18;
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 2, 24, h, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 8, 28, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    }

    ctx.restore();
    texture.needsUpdate = true;
  });

  return (
    <mesh position={[0, 0.02, 0.36]} rotation={[0, 0, 0]}>
      <planeGeometry args={[0.72, 0.38]} />
      <meshBasicMaterial ref={meshMatRef} toneMapped={false} />
    </mesh>
  );
}
