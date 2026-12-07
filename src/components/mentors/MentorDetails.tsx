"use client";

import { forwardRef } from "react";
import type { Mentor } from "./mentors";
import styles from "./MentorsSection.module.css";

interface MentorDetailsProps {
  mentor: Mentor;
}

const MentorDetails = forwardRef<HTMLDivElement, MentorDetailsProps>(function MentorDetails(
  { mentor },
  ref
) {
  return (
    <div ref={ref} className={styles.detailsWrap} aria-live="polite">
      <span className={styles.eyebrow} data-mentor-anim>
        <span className={styles.eyebrowAccent} aria-hidden="true" />
        Meet Our Mentors
      </span>

      <div className={styles.mask}>
        <h3 className={styles.mentorName} data-mentor-name>
          {mentor.name}
        </h3>
      </div>

      <p className={styles.designation} data-mentor-anim>
        {mentor.designation}
      </p>
      <p className={styles.expertise} data-mentor-anim>
        {mentor.expertise}
      </p>
      <blockquote className={styles.quote} data-mentor-anim>
        “{mentor.quote}”
      </blockquote>
    </div>
  );
});

export default MentorDetails;
