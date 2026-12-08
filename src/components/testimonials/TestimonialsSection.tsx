"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./TestimonialsSection.module.css";

export interface VideoTestimonial {
  id: string;
  name: string;
  course: string;
  duration: string;
  poster: string;
  /** Add your .mp4 video path here (e.g. "/testimonials/ananya.mp4") */
  videoUrl?: string;
  quote: string;
}

const TESTIMONIALS: VideoTestimonial[] = [
  {
    id: "vt-1",
    name: "Ananya Suresh",
    course: "Graphic Design + UI/UX With AI",
    duration: "0:48",
    poster: "/mentors/mentor-2.jpg",
    quote:
      "Working on real studio briefs with practising mentors gave me the confidence and portfolio to land my first UI/UX role.",
  },
  {
    id: "vt-2",
    name: "Faisal Rahman",
    course: "Film Poster Design",
    duration: "1:05",
    poster: "/mentors/mentor-1.jpg",
    quote:
      "Learning film poster key art straight from Yellowtooths workflows pushed my lighting, composition, and typography to industry level.",
  },
  {
    id: "vt-3",
    name: "Devika Nair",
    course: "Graphic Design + 3D With AI",
    duration: "0:54",
    poster: "/mentors/mentor-4.jpg",
    quote:
      "I joined with zero prior 3D experience. Within months, I was building procedural shaders and spatial renders I never thought I could create.",
  },
];

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const active = TESTIMONIALS[activeIndex];

  function openVideo(idx: number) {
    setActiveIndex(idx);
    dialogRef.current?.showModal();
  }

  function closeVideo() {
    videoRef.current?.pause();
    dialogRef.current?.close();
  }

  function prevVideo() {
    videoRef.current?.pause();
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  }

  function nextVideo() {
    videoRef.current?.pause();
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  }

  return (
    <section
      id="testimonials"
      className={styles.section}
      aria-labelledby="testimonials-title"
    >
      <div className={styles.header}>
        <h2 id="testimonials-title" className={styles.heading}>
          Testimonials<span className={styles.period}>.</span>
        </h2>
        <span className={styles.countBadge}>
          <span className={styles.countDot} aria-hidden="true" />
          Voices of GAA
        </span>
      </div>

      <ul className={styles.grid}>
        {TESTIMONIALS.map((item, idx) => (
          <li key={item.id}>
            <button
              type="button"
              className={styles.cardBtn}
              data-cursor="Play"
              onClick={() => openVideo(idx)}
              aria-label={`Play video testimonial by ${item.name} (${item.course})`}
            >
              <Image
                src={item.poster}
                alt={`${item.name} — ${item.course}`}
                fill
                sizes="(max-width: 700px) 92vw, (max-width: 960px) 46vw, 30vw"
                className={styles.posterImg}
              />
              <span className={styles.scrim} aria-hidden="true" />
              <span className={styles.duration}>{item.duration}</span>
              <span className={styles.playCircle} aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              </span>
              <div className={styles.cardContent}>
                <p className={styles.quoteSnippet}>“{item.quote}”</p>
                <div className={styles.authorRow}>
                  <span className={styles.name}>{item.name}</span>
                  <span className={styles.course}>{item.course}</span>
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="testimonial-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeVideo();
        }}
        onClose={() => videoRef.current?.pause()}
      >
        <div className={styles.modalShell}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeVideo}
            aria-label="Close video testimonial"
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
                  alt={active.name}
                  fill
                  sizes="(max-width: 768px) 92vw, 480px"
                  className={styles.posterImg}
                />
                <span className={styles.scrim} aria-hidden="true" />
                <p className={styles.modalQuote}>“{active.quote}”</p>
              </div>
            )}
          </div>

          <div className={styles.modalMeta}>
            <div className={styles.authorRow}>
              <span id="testimonial-modal-title" className={styles.name}>
                {active.name}
              </span>
              <span className={styles.course}>{active.course}</span>
            </div>
            <div className={styles.modalNav}>
              <button type="button" className={styles.modalNavBtn} onClick={prevVideo}>
                ← Prev
              </button>
              <button type="button" className={styles.modalNavBtn} onClick={nextVideo}>
                Next →
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
