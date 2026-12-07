"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useAssetPreloader } from "@/hooks/useAssetPreloader";
import { PRELOADER_CONFIG } from "./preloader.config";
import styles from "./Preloader.module.css";

interface PreloaderProps {
  onComplete?: () => void;
}

let hasPlayedInRuntime = false;

export default function Preloader({ onComplete }: PreloaderProps) {
  const [active, setActive] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const initialBackdropRef = useRef<HTMLDivElement>(null);
  const lineStageRef = useRef<HTMLDivElement>(null);
  const lineTrackRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const yellowLayerRef = useRef<HTMLDivElement>(null);
  const greenLayerRef = useRef<HTMLDivElement>(null);
  const blueLayerRef = useRef<HTMLDivElement>(null);
  const darkLayerRef = useRef<HTMLDivElement>(null);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBottomRef = useRef<HTMLDivElement>(null);
  const logoBoxRef = useRef<HTMLDivElement>(null);

  const isReadyRef = useRef(false);
  const waitingForAssetsRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const { isReady } = useAssetPreloader(active);

  useEffect(() => {
    isReadyRef.current = isReady;
    if (isReady && waitingForAssetsRef.current && tlRef.current) {
      waitingForAssetsRef.current = false;
      tlRef.current.resume();
    }
  }, [isReady]);

  // Drop the server-rendered cover once the real overlay is painted (or skipped).
  useLayoutEffect(() => {
    if (active || hasPlayedInRuntime) document.getElementById("gaa-preloader-cover")?.remove();
  }, [active]);

  // Decide synchronously before paint whether to show the preloader
  useLayoutEffect(() => {
    if (hasPlayedInRuntime) {
      window.dispatchEvent(new CustomEvent("gaa:preloader-complete"));
      onCompleteRef.current?.();
      return;
    }

    if (PRELOADER_CONFIG.onlyFirstVisitInSession) {
      try {
        if (window.sessionStorage.getItem(PRELOADER_CONFIG.sessionKey) === "1") {
          hasPlayedInRuntime = true;
          document.getElementById("gaa-preloader-cover")?.remove();
          window.dispatchEvent(new CustomEvent("gaa:preloader-complete"));
          onCompleteRef.current?.();
          return;
        }
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
    setActive(true);
  }, []);

  // Lock page scrolling while preloader is active
  useEffect(() => {
    if (!active) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.dataset.preloaderActive = "true";
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const preventScroll = (e: Event) => {
      if (e.cancelable) e.preventDefault();
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    return () => {
      delete html.dataset.preloaderActive;
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
    };
  }, [active]);

  // Master GSAP timeline
  useEffect(() => {
    if (!active) return;

    const overlay = overlayRef.current;
    const initialBackdrop = initialBackdropRef.current;
    const lineStage = lineStageRef.current;
    const lineTrack = lineTrackRef.current;
    const lineFill = lineFillRef.current;
    const yellowLayer = yellowLayerRef.current;
    const greenLayer = greenLayerRef.current;
    const blueLayer = blueLayerRef.current;
    const darkLayer = darkLayerRef.current;
    const curtainTop = curtainTopRef.current;
    const curtainBottom = curtainBottomRef.current;
    const logoBox = logoBoxRef.current;

    if (
      !overlay ||
      !initialBackdrop ||
      !lineStage ||
      !lineTrack ||
      !lineFill ||
      !yellowLayer ||
      !greenLayer ||
      !blueLayer ||
      !darkLayer ||
      !curtainTop ||
      !curtainBottom ||
      !logoBox
    ) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { timings, easings } = PRELOADER_CONFIG;

    const finishPreloader = () => {
      hasPlayedInRuntime = true;
      try {
        window.sessionStorage.setItem(PRELOADER_CONFIG.sessionKey, "1");
      } catch {
        // Ignore storage errors
      }
      setActive(false);
      window.dispatchEvent(new CustomEvent("gaa:preloader-complete"));
      onCompleteRef.current?.();
    };

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(darkLayer, { scaleX: 1 });
        gsap.set(initialBackdrop, { opacity: 0 });
        gsap.set(lineStage, { opacity: 0 });

        const simpleTl = gsap.timeline({ onComplete: finishPreloader });
        simpleTl
          .fromTo(
            logoBox,
            { opacity: 0, scale: 0.98 },
            { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" },
          )
          .to(overlay, { opacity: 0, duration: 0.45, delay: 0.45, ease: "power2.inOut" });
        tlRef.current = simpleTl;
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const verticalScaleX = Math.max(1.15, (vh / Math.max(1, vw)) * 1.15);
      const centerShiftY = 0; // Line already starts at the vertical centre
      const isMobile = window.matchMedia("(max-width: 700px), (max-width: 1100px) and (orientation: portrait)").matches;

      const progressProxy = { value: 0 };

      const tl = gsap.timeline({
        onComplete: finishPreloader,
      });
      tlRef.current = tl;

      // 0.0s - 0.5s: Initial off-white screen & 000% counter
      tl.addLabel("loadingStart", 0);

      // 0.5s - 4.5s: Horizontal yellow progress fill
      tl.to(
        progressProxy,
        {
          value: 100,
          duration: timings.loadingDuration,
          ease: easings.progress,
          onUpdate: () => {
            const val = progressProxy.value;
            if (val >= 96 && !isReadyRef.current) {
              waitingForAssetsRef.current = true;
              tl.pause();
            }
            gsap.set(lineFill, { scaleX: val / 100 });
          },
        },
        timings.initialHold,
      );

      tl.addLabel("loadingComplete");

      // 4.5s - 4.8s: Hold at 100%
      const rotationStart = timings.initialHold + timings.loadingDuration + timings.completeHold;

      // 4.8s - 5.7s: Smooth 90-deg clockwise horizontal-to-vertical line rotation
      tl.addLabel("lineRotation", rotationStart)
        .to(
          lineTrack,
          { opacity: 0, duration: 0.2, ease: "power1.out" },
          "lineRotation",
        )
        .to(
          lineFill,
          {
            transformOrigin: "50% 50%",
            rotation: 90,
            y: centerShiftY,
            scaleX: verticalScaleX,
            duration: timings.lineRotation,
            ease: easings.rotation,
            onUpdate: function () {
              if (isMobile) return;
              const p = this.progress();
              const blur = Math.sin(p * Math.PI) * 1.1;
              lineFill.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
            },
            onComplete: () => {
              lineFill.style.filter = "none";
            },
          },
          "lineRotation",
        );

      // 5.7s+: Symmetric vertical expansion & GAA colour layers
      const yellowStart = rotationStart + timings.lineRotation;
      const greenStart = yellowStart + 0.2;
      const blueStart = greenStart + 0.2;
      const darkStart = blueStart + 0.3;

      tl.addLabel("yellowExpansion", yellowStart)
        .to(
          yellowLayer,
          {
            scaleX: 1,
            duration: timings.yellowExpansion,
            ease: easings.expansion,
          },
          "yellowExpansion",
        )
        .addLabel("greenExpansion", greenStart)
        .to(
          greenLayer,
          {
            scaleX: 1,
            duration: timings.greenExpansion,
            ease: easings.expansion,
          },
          "greenExpansion",
        )
        .addLabel("blueExpansion", blueStart)
        .to(
          blueLayer,
          {
            scaleX: 1,
            duration: timings.blueExpansion,
            ease: easings.expansion,
          },
          "blueExpansion",
        )
        .addLabel("darkBackground", darkStart)
        .to(
          darkLayer,
          {
            scaleX: 1,
            duration: timings.darkExpansion,
            ease: easings.expansion,
          },
          "darkBackground",
        );

      // 6.9s - 7.6s: Original GAA logo left-to-right mask reveal
      const logoStart = darkStart + timings.darkExpansion;
      tl.addLabel("logoReveal", logoStart)
        .set([curtainTop, curtainBottom], { opacity: 1 }, "logoReveal")
        .set(
          [initialBackdrop, lineStage, yellowLayer, greenLayer, blueLayer, darkLayer],
          { opacity: 0 },
          "logoReveal",
        )
        .fromTo(
          logoBox,
          {
            clipPath: "inset(0% 100% 0% 0%)",
            scale: 0.96,
            opacity: 0.85,
            filter: isMobile ? "blur(0px)" : "blur(3px)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: timings.logoReveal,
            ease: easings.logoReveal,
          },
          "logoReveal",
        );

      // 7.6s - 8.2s: Hold fully visible logo
      tl.addLabel("logoHold", logoStart + timings.logoReveal);

      // 8.2s - 9.0s: Cinematic curtain homepage reveal
      const curtainStart = logoStart + timings.logoReveal + timings.logoHold;
      tl.addLabel("homepageReveal", curtainStart)
        .to(
          logoBox,
          {
            opacity: 0,
            scale: 0.94,
            duration: 0.36,
            ease: "power2.in",
          },
          "homepageReveal",
        )
        .to(
          curtainTop,
          {
            yPercent: -100,
            duration: timings.homepageReveal,
            ease: easings.curtain,
          },
          "homepageReveal+=0.08",
        )
        .to(
          curtainBottom,
          {
            yPercent: 100,
            duration: timings.homepageReveal,
            ease: easings.curtain,
          },
          "homepageReveal+=0.08",
        )
        .addLabel("preloaderComplete");
    }, overlay);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="status"
      aria-live="polite"
      aria-label="Loading Global Academy of Artistry"
    >
      <div ref={initialBackdropRef} className={styles.initialBackdrop} aria-hidden="true" />

      <div ref={lineStageRef} className={styles.lineStage} aria-hidden="true">
        <div ref={lineTrackRef} className={styles.lineTrack} />
        <div ref={lineFillRef} className={styles.lineFill} />
      </div>

      <div ref={yellowLayerRef} className={`${styles.expandLayer} ${styles.yellowLayer}`} aria-hidden="true" />
      <div ref={greenLayerRef} className={`${styles.expandLayer} ${styles.greenLayer}`} aria-hidden="true" />
      <div ref={blueLayerRef} className={`${styles.expandLayer} ${styles.blueLayer}`} aria-hidden="true" />
      <div ref={darkLayerRef} className={`${styles.expandLayer} ${styles.darkLayer}`} aria-hidden="true" />

      <div ref={curtainTopRef} className={styles.curtainTop} aria-hidden="true" />
      <div ref={curtainBottomRef} className={styles.curtainBottom} aria-hidden="true" />

      <div className={styles.logoStage}>
        <div ref={logoBoxRef} className={styles.logoBox}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PRELOADER_CONFIG.logoSrc}
            alt="Global Academy of Artistry by Yellowtooths"
            className={styles.logoImg}
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
}
