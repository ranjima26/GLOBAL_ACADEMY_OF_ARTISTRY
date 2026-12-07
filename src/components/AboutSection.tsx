"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/app/academy-info.module.css";

const faqs = [
  [
    "1. What is Global Academy of Artistry (GAA)?",
    "Global Academy of Artistry is a creative learning academy focused on developing students' artistic and technical skills through industry-oriented training and practical learning experiences.",
  ],
  [
    "2. Who can join GAA courses?",
    "Anyone with an interest in creativity and design can join GAA. Our courses are suitable for students, beginners, aspiring designers, and professionals looking to enhance their creative skills.",
  ],
  [
    "3. Do I need prior design experience to enroll?",
    "No prior experience is required. Our courses are designed to guide beginners from the basics to advanced concepts, helping them build confidence and develop their skills.",
  ],
  [
    "4. What courses are available at GAA?",
    "GAA offers creative courses in fields such as Graphic Design, UI/UX Design, Motion Graphics, Poster Design, and other digital creative disciplines.",
  ],
  [
    "5. Are the courses practical or theory-based?",
    "Our courses focus on hands-on practical learning, creative assignments, and real-world projects, helping students gain the skills and experience needed for the creative industry.",
  ],
  [
    "6. How can I enroll in a course?",
    "You can enroll quickly using the Enroll Now form inside each course section, or by reaching out to our team directly. Our team will guide you through the available courses, fees, schedules, and admission process.",
  ],
] as const;

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mobile = window.matchMedia("(max-width: 700px), (max-width: 1100px) and (orientation: portrait)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = [...root.querySelectorAll<HTMLElement>("[data-slide]")];

    const syncStatic = () => {
      items.forEach((el) => {
        el.dataset.visible = "true";
      });
    };

    if (!mobile.matches || reduced.matches) {
      syncStatic();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!mobile.matches || reduced.matches) return;
        entries.forEach((entry) => {
          const target = entry.target as HTMLElement;
          target.dataset.visible = entry.isIntersecting ? "true" : "false";
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    const setup = () => {
      observer.disconnect();
      if (!mobile.matches || reduced.matches) {
        syncStatic();
        return;
      }
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
        el.dataset.visible = inView ? "true" : "false";
        observer.observe(el);
      });
    };

    setup();
    mobile.addEventListener("change", setup);
    reduced.addEventListener("change", setup);

    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", setup);
      reduced.removeEventListener("change", setup);
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className={styles.panel}
      aria-labelledby="about-title"
    >
      <div className={styles.about}>
        <h2
          id="about-title"
          className={`${styles.heading} ${styles.slideItem}`}
          data-slide="left"
          data-visible="true"
        >
          About the<br />academy<span className={styles.period}>.</span>
        </h2>
        <div className={styles.faqColumn}>
          <h3
            className={`${styles.faqHeading} ${styles.slideItem}`}
            data-slide="right"
            data-visible="true"
          >
            Got Questions? We&apos;ve Got Answers<span className={styles.period}>.</span>
          </h3>
          <dl className={styles.faqs}>
            {faqs.map(([question, answer], index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  className={`${styles.faq} ${styles.slideItem}`}
                  key={question}
                  data-slide={index % 2 === 0 ? "right" : "left"}
                  data-visible="true"
                  data-open={isOpen ? "true" : "false"}
                  style={{ transitionDelay: `${index * 60}ms` }}
                  onMouseEnter={() => setOpenIndex(index)}
                  onMouseLeave={() => setOpenIndex((prev) => (prev === index ? null : prev))}
                >
                  <dt>
                    <button
                      type="button"
                      className={styles.faqTrigger}
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                    >
                      <span>{question}</span>
                      <span className={styles.faqIcon} aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path
                            d="M3.5 6L8 10.5L12.5 6"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </dt>
                  <div className={styles.faqAnswerWrap} aria-hidden={!isOpen}>
                    <dd>{answer}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
