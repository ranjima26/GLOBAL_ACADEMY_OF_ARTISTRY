"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./ArtistrySessions.module.css";

export interface WorkshopClip {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  duration: string;
  poster: string;
  /** Drop your workshop .mp4 in public/sessions/ and set e.g. "/sessions/workshop-1.mp4" */
  videoUrl?: string;
  description: string;
}

const WORKSHOP_CLIPS: WorkshopClip[] = [
  {
    id: "clip-1",
    tag: "Workshop",
    title: "Cinema Key Art Breakdown",
    subtitle: "Poster Design & Lighting",
    duration: "0:42",
    poster: "/course-prints/film-course.jpg",
    description:
      "Inside our live studio workshop breaking down atmospheric lighting rigs, title typography, and layered compositing.",
  },
  {
    id: "clip-2",
    tag: "3D Lab",
    title: "Spatial Lookdev Session",
    subtitle: "Blender & AI Shaders",
    duration: "0:36",
    poster: "/showcase/spatial-render.jpg",
    description:
      "Short highlight from our 3D spatial workshop covering procedural shaders, reflections, and golden-hour lighting.",
  },
  {
    id: "clip-3",
    tag: "UI/UX Jam",
    title: "AI-Assisted Prototyping",
    subtitle: "Figma Systems & Flows",
    duration: "0:51",
    poster: "/course-prints/uiux-course.jpg",
    description:
      "Rapid interface prototyping session where students turn wireframes into interactive design systems.",
  },
  {
    id: "clip-4",
    tag: "Critique",
    title: "Live Studio Portfolio Review",
    subtitle: "Mentor Feedback Clip",
    duration: "0:45",
    poster: "/showcase/graphic-zine.jpg",
    description:
      "Real-time critique session with Yellowtooths creative directors reviewing print layouts and visual storytelling.",
  },
  {
    id: "clip-5",
    tag: "Poster Lab",
    title: "Typography & Grid Composition",
    subtitle: "Swiss Modernist Workshop",
    duration: "0:39",
    poster: "/showcase/poster-neon.jpg",
    description:
      "Hands-on workshop exploring bold display typography, geometric contrast, and poster hierarchy.",
  },
  {
    id: "clip-6",
    tag: "AI Growth",
    title: "Creative Ad Systems",
    subtitle: "AI Copy & Funnel Design",
    duration: "0:48",
    poster: "/course-prints/marketing-course.jpg",
    description:
      "Workshop highlight covering AI-assisted campaign visuals, hook testing, and social creative systems.",
  },
];

// Duplicate once for a seamless infinite right-to-left loop
const LOOP_CLIPS = [...WORKSHOP_CLIPS, ...WORKSHOP_CLIPS];

export default function ArtistrySessions() {
  const [activeIndex, setActiveIndex] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const motionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const loopTweenRef = useRef<gsap.core.Tween | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const active = WORKSHOP_CLIPS[activeIndex];

  useEffect(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewportEl || !trackEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionEls = motionRefs.current.filter((el): el is HTMLDivElement => el !== null);

    if (reducedMotion) {
      gsap.set(trackEl, { x: 0 });
      motionEls.forEach((el) => gsap.set(el, { rotation: 0, y: 0 }));
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1081px)",
        isCompact: "(max-width: 1080px)",
      },
      (context) => {
        const { isCompact } = context.conditions as { isDesktop: boolean; isCompact: boolean };
        const maxTilt = isCompact ? 3.5 : 5.5;
        const maxVertical = isCompact ? 10 : 16;
        const duration = isCompact ? 28 : 38;

        const updateCardTilts = () => {
          const vpRect = viewportEl.getBoundingClientRect();
          const vpCenter = vpRect.left + vpRect.width * 0.5;
          const halfWidth = Math.max(1, vpRect.width * 0.5);

          motionEls.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.right < vpRect.left - 320 || rect.left > vpRect.right + 320) return;

            const cardCenter = rect.left + rect.width * 0.5;
            const norm = Math.max(-1.3, Math.min(1.3, (cardCenter - vpCenter) / halfWidth));
            const rotation = Math.max(-maxTilt, Math.min(maxTilt, norm * maxTilt));
            const yOffset = Math.pow(Math.abs(norm), 1.5) * maxVertical;

            gsap.set(el, { rotation, y: yOffset });
          });
        };

        const getLoopWidth = () => trackEl.scrollWidth / 2;

        const tween = gsap.to(trackEl, {
          x: () => -getLoopWidth(),
          duration,
          ease: "none",
          repeat: -1,
          modifiers: {
            x: gsap.utils.unitize((x) => {
              const w = getLoopWidth();
              return w > 0 ? parseFloat(x) % w : 0;
            }),
          },
          onUpdate: updateCardTilts,
        });

        loopTweenRef.current = tween;
        updateCardTilts();

        return () => {
          tween.kill();
          loopTweenRef.current = null;
        };
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  function handlePauseLoop() {
    if (loopTweenRef.current) {
      gsap.to(loopTweenRef.current, { timeScale: 0, duration: 0.4, ease: "power2.out" });
    }
  }

  function handleResumeLoop() {
    if (loopTweenRef.current) {
      gsap.to(loopTweenRef.current, { timeScale: 1, duration: 0.5, ease: "power2.inOut" });
    }
  }

  function openClip(idx: number) {
    setActiveIndex(idx % WORKSHOP_CLIPS.length);
    dialogRef.current?.showModal();
  }

  function closeClip() {
    videoRef.current?.pause();
    dialogRef.current?.close();
  }

  function prevClip() {
    videoRef.current?.pause();
    setActiveIndex((prev) => (prev - 1 + WORKSHOP_CLIPS.length) % WORKSHOP_CLIPS.length);
  }

  function nextClip() {
    videoRef.current?.pause();
    setActiveIndex((prev) => (prev + 1) % WORKSHOP_CLIPS.length);
  }

  return (
    <section
      id="artistry-sessions"
      className={styles.section}
      aria-labelledby="artistry-sessions-title"
    >
      <div className={styles.header}>
        <h2 id="artistry-sessions-title" className={styles.heading}>
          Artistry Sessions<span className={styles.period}>.</span>
        </h2>
        <span className={styles.tag}>
          <span className={styles.tagDot} aria-hidden="true" />
          Inside the Studio
        </span>
      </div>

      <div
        ref={viewportRef}
        className={styles.trackViewport}
        onMouseEnter={handlePauseLoop}
        onMouseLeave={handleResumeLoop}
      >
        <ul ref={trackRef} className={styles.grid}>
          {LOOP_CLIPS.map((clip, idx) => {
            const isDuplicate = idx >= WORKSHOP_CLIPS.length;
            return (
              <li
                key={`${clip.id}-${idx}`}
                className={styles.trackItem}
                aria-hidden={isDuplicate ? "true" : undefined}
              >
                <div
                  ref={(el) => {
                    motionRefs.current[idx] = el;
                  }}
                  className={styles.motionInner}
                >
                  <button
                    type="button"
                    className={styles.clipCard}
                    data-cursor="Play"
                    tabIndex={isDuplicate ? -1 : undefined}
                    onClick={() => openClip(idx)}
                    aria-label={`Play workshop clip: ${clip.title}`}
                  >
                    <Image
                      src={clip.poster}
                      alt={isDuplicate ? "" : clip.title}
                      fill
                      sizes="(max-width: 700px) 68vw, (max-width: 1080px) 32vw, 28vw"
                      className={styles.posterImg}
                    />
                    <span className={styles.scrim} aria-hidden="true" />
                    <div className={styles.topBadges}>
                      <span className={styles.clipPill}>{clip.tag}</span>
                      <span className={styles.duration}>{clip.duration}</span>
                    </div>
                    <span className={styles.playCircle} aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    </span>
                    <div className={styles.clipBody}>
                      <h3 className={styles.clipTitle}>{clip.title}</h3>
                      <p className={styles.clipSub}>{clip.subtitle}</p>
                    </div>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="session-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeClip();
        }}
        onClose={() => videoRef.current?.pause()}
      >
        <div className={styles.modalShell}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeClip}
            aria-label="Close workshop clip"
          >
            ×
          </button>

          <div className={styles.videoFrame}>
            {active.videoUrl ? (
              <video
                key={active.id}
                ref={videoRef}
                src={active.videoUrl}
                poster={active.poster}
                controls
                autoPlay
                playsInline
                className={styles.videoPlayer}
              />
            ) : (
              <div className={styles.videoPlaceholder}>
                <Image
                  src={active.poster}
                  alt={active.title}
                  fill
                  sizes="(max-width: 768px) 92vw, 480px"
                  className={styles.posterImg}
                />
                <span className={styles.scrim} aria-hidden="true" />
                <p className={styles.modalDesc}>{active.description}</p>
              </div>
            )}
          </div>

          <div className={styles.modalFooter}>
            <div>
              <span className={styles.clipPill}>{active.tag}</span>
              <h3 id="session-modal-title" className={styles.clipTitle} style={{ marginTop: "0.35rem" }}>
                {active.title}
              </h3>
            </div>
            <div className={styles.modalNav}>
              <button type="button" className={styles.modalNavBtn} onClick={prevClip}>
                ← Prev
              </button>
              <button type="button" className={styles.modalNavBtn} onClick={nextClip}>
                Next →
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
