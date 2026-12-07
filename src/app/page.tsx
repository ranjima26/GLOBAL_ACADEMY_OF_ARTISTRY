import GalleryHeader from "@/components/GalleryHeader";
import Hero from "@/components/Hero";
import Works from "@/components/Works";
import ArtistrySessions from "@/components/sessions/ArtistrySessions";
import AboutSection from "@/components/AboutSection";
import MentorsSection from "@/components/mentors/MentorsSection";
import StudentShowcase from "@/components/showcase/StudentShowcase";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";
import styles from "./academy-info.module.css";

export default function Home() {
  return (
    <>
      <GalleryHeader />

      <main className="gallery">
        <Hero />
        <Works />

        <ArtistrySessions />

        <AboutSection />

        <MentorsSection />

        <StudentShowcase />

        <TestimonialsSection />

        <section id="contact" className={styles.panel} aria-labelledby="contact-title">
          <div className={styles.contact}>
            <div className={styles.contactBody}>
              <div>
                <h2 id="contact-title" className={styles.heading}>
                  Say hello<span className={styles.contactPeriod}>.</span>
                </h2>
                <p className={styles.invitation}>Ask us about a course or the next intake.</p>
                <a className={styles.email} href="mailto:info@ytgaa.com">
                  <span>Email the academy</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3 8H13M13 8L9 4M13 8L9 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <div className={styles.contactMeta}>
                  <div className={styles.locationBadge}>
                    <span className={styles.locationIcon} aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
                      </svg>
                    </span>
                    <span>Kochi, Kerala</span>
                  </div>
                  <span className={styles.metaDivider} aria-hidden="true" />
                  <div className={styles.socialLinks}>
                    <a
                      href="https://www.instagram.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialBtn}
                      aria-label="Global Academy of Artistry on Instagram"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </a>
                    <a
                      href="https://www.youtube.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialBtn}
                      aria-label="Global Academy of Artistry on YouTube"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M23 7.1a3 3 0 00-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 001 7.1 31.2 31.2 0 00.5 12a31.2 31.2 0 00.5 4.9 3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31.2 31.2 0 00.5-4.9 31.2 31.2 0 00-.5-4.9zM9.7 15.2V8.8l5.8 3.2-5.8 3.2z" />
                      </svg>
                    </a>
                    <a
                      href="https://www.linkedin.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialBtn}
                      aria-label="Global Academy of Artistry on LinkedIn"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.36 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
              <div className={styles.mapWrap}>
                <svg className={styles.mapOrbit} viewBox="0 0 540 260" fill="none" aria-hidden="true">
                  <ellipse
                    cx="270"
                    cy="130"
                    rx="258"
                    ry="82"
                    transform="rotate(-18 270 130)"
                    stroke="#F4B41A"
                    strokeWidth="1.5"
                    strokeOpacity="0.4"
                  />
                  <ellipse
                    className={styles.mapOrbitRunner}
                    cx="270"
                    cy="130"
                    rx="258"
                    ry="82"
                    transform="rotate(-18 270 130)"
                    stroke="#F4B41A"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
                <svg className={styles.mapSparks} viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <path d="M8 22L13 8" stroke="#F4B41A" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M16 26L28 14" stroke="#F4B41A" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M20 33L34 29" stroke="#F4B41A" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Yellowtooths,+Thrikkakara,+Kochi,+Kerala"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mapCard}
                  aria-label="Open Yellowtooths, Thrikkakara, Kochi, Kerala on Google Maps"
                >
                  <svg className={styles.mapSvg} viewBox="0 0 440 284" fill="none" aria-hidden="true">
                    {/* Base map land */}
                    <rect width="440" height="284" fill="#EFF1F3" />
                    {/* Arabian Sea / Kochi Backwaters */}
                    <path d="M0 0H76L95 102L118 205L138 284H0V0Z" fill="#AED3F7" />
                    <path d="M72 240C108 210 146 225 185 220C225 215 250 190 286 198C320 206 356 242 392 238L440 234V250L394 254C354 258 320 222 286 216C252 209 224 233 186 237C150 241 116 233 88 258L72 240Z" fill="#B7D9F8" />
                    {/* Green parks */}
                    <path d="M135 218L178 210L186 228L142 234Z" fill="#CBE5C8" />
                    <path d="M238 98L284 92L290 128L244 134Z" fill="#D4EAD1" />
                    <path d="M310 224L366 210L378 238L318 246Z" fill="#CBE5C8" />
                    {/* Secondary street grid */}
                    <path d="M90 38H440M100 78H440M110 120H440M116 164H440M128 206H440" stroke="#FFFFFF" strokeWidth="3.5" />
                    <path d="M145 0V284M196 0V284M250 0V284M304 0V284M356 0V284M406 0V284" stroke="#FFFFFF" strokeWidth="3.5" />
                    <path d="M118 52L265 158M165 262L295 48M220 284L395 118" stroke="#FFFFFF" strokeWidth="2.5" />
                    {/* Major highway */}
                    <path d="M322 284C330 230 326 186 344 145C362 102 396 55 426 0" stroke="#F8D896" strokeWidth="7" strokeLinecap="round" />
                    <path d="M322 284C330 230 326 186 344 145C362 102 396 55 426 0" stroke="#FFF4DB" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  {/* Envelope / Letterbox fold seams & top flap */}
                  <svg className={styles.envelopeOverlay} viewBox="0 0 440 284" fill="none" aria-hidden="true">
                    <defs>
                      <filter id="flapShadow" x="-10%" y="-10%" width="120%" height="130%">
                        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.12" />
                      </filter>
                    </defs>
                    {/* Bottom/side envelope fold seams */}
                    <path d="M0 284L172 138M440 284L268 138" stroke="#FFFFFF" strokeWidth="2.2" strokeOpacity="0.9" />
                    <path d="M0 284L172 138M440 284L268 138" stroke="#181817" strokeWidth="0.75" strokeOpacity="0.12" />
                    {/* Top triangular envelope flap */}
                    <path
                      className={styles.envelopeFlap}
                      d="M0 0H440L242 152C229 162 211 162 198 152L0 0Z"
                      fill="rgba(252, 249, 240, 0.72)"
                      stroke="rgba(24, 24, 23, 0.12)"
                      strokeWidth="1"
                      filter="url(#flapShadow)"
                    />
                  </svg>
                  <div className={styles.mapOverlay}>
                    <span className={styles.mapPin} aria-hidden="true">
                      <svg width="34" height="44" viewBox="0 0 34 44" fill="none">
                        <path
                          d="M17 2C8.716 2 2 8.716 2 17c0 10.75 15 24.5 15 24.5S32 27.75 32 17c0-8.284-6.716-15-15-15z"
                          fill="#F5B81D"
                          stroke="#B87E00"
                          strokeWidth="1.2"
                        />
                        <circle cx="17" cy="17" r="5.5" fill="#181817" />
                        <circle cx="17" cy="17" r="2.4" fill="#FFFFFF" />
                      </svg>
                    </span>
                    <div className={styles.mapCallout}>
                      <strong>GAA</strong>
                      <span>Thrikkakara, Kochi - 682021</span>
                    </div>
                  </div>
                </a>
              </div>
            </div>
            <footer className={styles.footer}>
              <span>© 2026 Global Academy of Artistry</span>
              <a href="#home">Back to the entrance</a>
            </footer>
          </div>
        </section>
      </main>
    </>
  );
}
