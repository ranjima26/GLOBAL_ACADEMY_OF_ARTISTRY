"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// three.js + GSAP robot scene: load only once the user opens enrollment.
type EnrollmentModalProps = { open: boolean; defaultProgram: string; onClose: () => void };

// Shown if the modal chunk fails to download (e.g. flaky network); a reload refetches it.
function EnrollmentLoadError({ open, onClose }: EnrollmentModalProps) {
  if (!open) return null;
  return (
    <div role="alertdialog" aria-live="assertive" style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", background: "rgba(0,0,0,.6)" }}>
      <div style={{ background: "#FAF9F5", color: "#181817", padding: "1.5rem", borderRadius: 12, maxWidth: 360, textAlign: "center" }}>
        <p>We couldn&apos;t load the enrollment form. Check your connection and try again.</p>
        <div style={{ display: "flex", gap: ".75rem", justifyContent: "center", marginTop: "1rem" }}>
          <button type="button" onClick={() => window.location.reload()}>Reload</button>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

const EnrollmentModal = dynamic<EnrollmentModalProps>(
  () =>
    import("./enrollment/EnrollmentModal").catch((err) => {
      console.error("Failed to load enrollment modal", err);
      return { default: EnrollmentLoadError };
    }),
  { ssr: false },
);
import Painter from "./Painter";
import { courses, type Course } from "./courses";
import styles from "./Works.module.css";

function CourseArt({ art, color }: { art: Course["art"]; color: string }) {
  return (
    <span className={`${styles.art} ${styles[art]}`} style={{ background: color }} aria-hidden="true">
      {art === "uiux" && (
        <Image src="/course-prints/uiux-course.jpg" fill sizes="(max-width: 1100px) 92vw, 40vw" alt="" style={{ objectFit: "cover" }} />
      )}
      {art === "spatial" && (
        <Image src="/course-prints/spatial-course.jpg" fill sizes="(max-width: 1100px) 92vw, 40vw" alt="" style={{ objectFit: "cover" }} />
      )}
      {art === "film" && (
        <Image src="/course-prints/film-course.jpg" fill sizes="(max-width: 1100px) 92vw, 40vw" alt="" style={{ objectFit: "cover" }} />
      )}
      {art === "marketing" && (
        <Image src="/course-prints/marketing-course.jpg" fill sizes="(max-width: 1100px) 92vw, 40vw" alt="" style={{ objectFit: "cover" }} />
      )}
    </span>
  );
}

export default function Works() {
  const dialog = useRef<HTMLDialogElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const cardItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [course, setCourse] = useState<Course>(courses[0]);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollMounted, setEnrollMounted] = useState(false);
  if (enrollOpen && !enrollMounted) setEnrollMounted(true);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = cardItemRefs.current.filter((el): el is HTMLLIElement => el !== null);
    if (items.length === 0) return;

    const mm = gsap.matchMedia();

    mm.add("(max-width: 700px), (max-width: 1100px) and (orientation: portrait)", () => {
      items.forEach((item, idx) => {
        const fromX = idx % 2 === 0 ? -72 : 72;
        gsap.fromTo(
          item,
          { x: fromX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1.25,
            ease: "power2.out",
            scrollTrigger: {
              trigger: item,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  function showCourse(item: Course) {
    setCourse(item);
    dialog.current?.showModal();
  }

  function openEnroll() {
    dialog.current?.close();
    setEnrollOpen(true);
  }

  return (
    <section
      id="courses"
      ref={sectionRef}
      className={`course-section ${styles.exhibit}`}
      aria-labelledby="courses-title"
    >
      <h2 id="courses-title" className={styles.heading}>
        Courses<span className={styles.period}>.</span>
      </h2>
      <ul className={styles.wall}>
        {courses.map((item, idx) => (
          <li
            key={item.art}
            id={`course-${item.art}`}
            ref={(el) => {
              cardItemRefs.current[idx] = el;
            }}
          >
            <button
              type="button"
              data-course={item.art}
              aria-haspopup="dialog"
              aria-label={`View ${item.title}`}
              className={styles.card}
              data-cursor="View"
              onClick={() => showCourse(item)}
            >
              <span className={styles.frame}><CourseArt art={item.art} color={item.color} /></span>
              <span className={styles.caption}>
                <span className={styles.cardNum}>{item.num}</span>
                <span className={styles.title}>{item.title}</span>
                <span className={styles.tag}>{item.category} · {item.duration}</span>
              </span>
            </button>
          </li>
        ))}
        <li className={styles.studio} aria-hidden="true">
          <Painter />
        </li>
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="course-detail-title"
        aria-describedby="course-description"
        className={styles.dialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <article className={styles.sheet}>
          <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close course details">×</button>
          <CourseArt art={course.art} color={course.color} />
          <div className={styles.description}>
            <div className={styles.sheetMeta}>
              <span className={styles.sheetNum}>{course.num}</span>
              <span className={styles.sheetCategory}>{course.category}</span>
              <span className={styles.sheetDuration}>{course.duration}</span>
            </div>
            <h3 id="course-detail-title">{course.title}</h3>
            <p className={styles.crashLabel}>✦ {course.crashCourse}</p>
            <p id="course-description" className={styles.sheetCopy}>{course.description}</p>
            <div className={styles.skillsBlock}>
              <span className={styles.skillsLabel}>What you&apos;ll master</span>
              <ul className={styles.skillTags}>
                {course.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
            <div className={styles.sheetActions}>
              <button type="button" className={styles.enrollBtn} onClick={openEnroll}>
                Enroll Now →
              </button>
              <a
                href="https://wa.me/+919999999999"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappBtn}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Chat WhatsApp
              </a>
            </div>
          </div>
        </article>
      </dialog>
      {enrollMounted && (
      <EnrollmentModal
        open={enrollOpen}
        defaultProgram={course.title}
        onClose={() => setEnrollOpen(false)}
      />
      )}
    </section>
  );
}
