"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type {
  FloatingObjectType,
  RobotBodyAnimation,
  RobotExpression,
} from "@/types/robot";
import CreativeStudio from "./CreativeStudio";
import FloatingCreativeObjects from "./FloatingCreativeObjects";
import GAABuddyModel from "./GAABuddyModel";

interface WebGLErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  { hasError: boolean }
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface GAABuddySceneProps {
  active: boolean;
  animation: RobotBodyAnimation;
  expression: RobotExpression;
  floatingObjects: FloatingObjectType[];
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  fallback: React.ReactNode;
}

export default function GAABuddyScene({
  active,
  animation,
  expression,
  floatingObjects,
  pointerRef,
  reducedMotion,
  fallback,
}: GAABuddySceneProps) {
  const [docVisible, setDocVisible] = useState(true);
  const [webglSupported] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const testCanvas = document.createElement("canvas");
      return Boolean(
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onVisibility = () => {
      setDocVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (!webglSupported) return <>{fallback}</>;

  const shouldRender = active && docVisible;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={shouldRender ? "always" : "never"}
        camera={{ position: [0, 0.25, 3.35], fov: 38 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <color attach="background" args={["#efeae0"]} />
        <Suspense fallback={null}>
          <CreativeStudio />
          <GAABuddyModel
            animation={animation}
            expression={expression}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
          <FloatingCreativeObjects
            objects={floatingObjects}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
