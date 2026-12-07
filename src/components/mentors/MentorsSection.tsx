import MentorCarousel from "./MentorCarousel";
import styles from "./MentorsSection.module.css";

export default function MentorsSection() {
  return (
    <section
      id="mentors"
      className={styles.section}
      aria-labelledby="mentors-title"
    >
      <MentorCarousel />
    </section>
  );
}
