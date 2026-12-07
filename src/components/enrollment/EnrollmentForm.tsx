"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Compass,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Send,
  User,
} from "lucide-react";
import { courses } from "@/components/courses";
import { COURSE_REACTIONS } from "@/config/courseReactions";
import {
  INTERACTION_MESSAGES,
  SUBMISSION_MESSAGES,
  VALIDATION_MESSAGES,
} from "@/config/robotMessages";
import type { RobotMessage } from "@/types/robot";
import styles from "./EnrollmentModal.module.css";

interface EnrollmentFormProps {
  defaultProgram: string;
  onRobotMessage: (msg: RobotMessage, opts?: { allowDuplicate?: boolean }) => void;
  onSubmitSuccess: () => void;
  onClose: () => void;
  formContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function EnrollmentForm({
  defaultProgram,
  onRobotMessage,
  onSubmitSuccess,
  onClose,
  formContainerRef,
}: EnrollmentFormProps) {
  const [fullName, setFullName] = useState("");
  const [cityState, setCityState] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [qualification, setQualification] = useState("");
  const [program, setProgram] = useState(defaultProgram);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const greetedNameRef = useRef("");
  const nameDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nameDebounceRef.current) window.clearTimeout(nameDebounceRef.current);
    };
  }, []);

  const triggerNameGreeting = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length < 2) return;
    const firstName = trimmed.split(/\s+/)[0];
    if (!firstName || firstName.toLowerCase() === greetedNameRef.current) return;
    greetedNameRef.current = firstName.toLowerCase();
    onRobotMessage(INTERACTION_MESSAGES.nameGreeting(firstName));
  };

  const handleNameChange = (value: string) => {
    setFullName(value);
    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
    if (nameDebounceRef.current) window.clearTimeout(nameDebounceRef.current);
    nameDebounceRef.current = window.setTimeout(() => {
      triggerNameGreeting(value);
    }, 1100);
  };

  const handleNameBlur = () => {
    if (nameDebounceRef.current) window.clearTimeout(nameDebounceRef.current);
    triggerNameGreeting(fullName);
  };

  const handleProgramChange = (nextTitle: string) => {
    setProgram(nextTitle);
    const matched = courses.find((c) => c.title === nextTitle);
    if (matched && COURSE_REACTIONS[matched.art]) {
      onRobotMessage(COURSE_REACTIONS[matched.art].message, { allowDuplicate: true });
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = phone.replace(/\D/g, "");

    if (!fullName.trim()) nextErrors.fullName = "Please enter your full name.";
    if (!cityState.trim()) nextErrors.cityState = "Please enter your city and state.";
    if (!email.trim()) nextErrors.email = "Please enter your email address.";
    else if (!emailRegex.test(email.trim())) nextErrors.email = "Please enter a valid email address.";
    if (!phone.trim()) nextErrors.phone = "Please enter your phone number.";
    else if (phoneDigits.length < 8) nextErrors.phone = "Please enter a valid phone number.";
    if (!qualification.trim()) nextErrors.qualification = "Please enter your current qualification.";

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.email && email.trim()) {
        onRobotMessage(VALIDATION_MESSAGES.invalidEmail, { allowDuplicate: true });
      } else if (nextErrors.phone && phone.trim()) {
        onRobotMessage(VALIDATION_MESSAGES.invalidPhone, { allowDuplicate: true });
      } else {
        onRobotMessage(VALIDATION_MESSAGES.missingRequired, { allowDuplicate: true });
      }
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setApiError("");

    if (!validate()) return;

    setIsSubmitting(true);
    onRobotMessage(SUBMISSION_MESSAGES.submitting, { allowDuplicate: true });

    try {
      const apiUrl = process.env.NEXT_PUBLIC_ENROLL_API_URL;
      if (apiUrl) {
        const matched = courses.find((c) => c.title === program);
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            full_name: fullName.trim(),
            city_state: cityState.trim(),
            email: email.trim(),
            phone: phone.trim(),
            qualification: qualification.trim(),
            program: program,
            course_key: matched?.art ?? "",
          }),
        });
        if (!res.ok) {
          throw new Error(`Submission failed (${res.status})`);
        }
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 1100));
      }

      setSubmitted(true);
      onSubmitSuccess();
    } catch {
      setApiError("We couldn't submit your application right now. Please try again.");
      onRobotMessage(SUBMISSION_MESSAGES.error, { allowDuplicate: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDone = () => {
    setFullName("");
    setCityState("");
    setEmail("");
    setPhone("");
    setQualification("");
    setErrors({});
    setApiError("");
    setSubmitted(false);
    greetedNameRef.current = "";
    onClose();
  };

  return (
    <div ref={formContainerRef} className={styles.formPane}>
      <span className={styles.badge} data-form-stagger>
        ✦ ADMISSIONS 2027 • GAA
      </span>
      <h2 id="quick-enroll-title" className={styles.heading} data-form-stagger>
        Quick <span className={styles.headingAccent}>Enroll</span>
      </h2>
      <p className={styles.subtitle} data-form-stagger>
        Take the first step toward your creative career at Global Academy of Artistry.
      </p>

      {submitted ? (
        <div className={styles.successBox}>
          <div className={styles.successIcon} aria-hidden="true">
            ✓
          </div>
          <h3 className={styles.successTitle}>Application Received!</h3>
          <p className={styles.successText}>
            Thank you, <strong>{fullName}</strong>. Our admissions team will reach out shortly
            regarding:
          </p>
          <div className={styles.successProgramPill}>{program}</div>
          <button type="button" className={styles.successDoneBtn} onClick={handleDone}>
            Done
          </button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.row2} data-form-stagger>
            <div className={styles.fieldGroup}>
              <label className={styles.field}>
                <span className={styles.icon} aria-hidden="true">
                  <User size={15} />
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  onBlur={handleNameBlur}
                  placeholder="Your full name"
                  aria-label="Full name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={styles.input}
                />
              </label>
              {errors.fullName && (
                <span className={styles.errorText} role="alert">
                  {errors.fullName}
                </span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.field}>
                <span className={styles.icon} aria-hidden="true">
                  <MapPin size={15} />
                </span>
                <input
                  type="text"
                  required
                  value={cityState}
                  onChange={(e) => {
                    setCityState(e.target.value);
                    if (errors.cityState) setErrors((prev) => ({ ...prev, cityState: "" }));
                  }}
                  placeholder="City, State"
                  aria-label="City and State"
                  aria-invalid={Boolean(errors.cityState)}
                  className={styles.input}
                />
              </label>
              {errors.cityState && (
                <span className={styles.errorText} role="alert">
                  {errors.cityState}
                </span>
              )}
            </div>
          </div>

          <div className={styles.row2} data-form-stagger>
            <div className={styles.fieldGroup}>
              <label className={styles.field}>
                <span className={styles.icon} aria-hidden="true">
                  <Mail size={15} />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  aria-invalid={Boolean(errors.email)}
                  className={styles.input}
                />
              </label>
              {errors.email && (
                <span className={styles.errorText} role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.field}>
                <span className={styles.icon} aria-hidden="true">
                  <Phone size={15} />
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                  }}
                  placeholder="+91 98765 43210"
                  aria-label="Phone number"
                  aria-invalid={Boolean(errors.phone)}
                  className={styles.input}
                />
              </label>
              {errors.phone && (
                <span className={styles.errorText} role="alert">
                  {errors.phone}
                </span>
              )}
            </div>
          </div>

          <div className={styles.fieldGroup} data-form-stagger>
            <label className={styles.field}>
              <span className={styles.icon} aria-hidden="true">
                <GraduationCap size={15} />
              </span>
              <input
                type="text"
                required
                value={qualification}
                onFocus={() => onRobotMessage(INTERACTION_MESSAGES.qualificationFocus)}
                onChange={(e) => {
                  setQualification(e.target.value);
                  if (errors.qualification) setErrors((prev) => ({ ...prev, qualification: "" }));
                }}
                placeholder="Current qualification (e.g. Bachelor of Design / 12th Std)"
                aria-label="Current qualification"
                aria-invalid={Boolean(errors.qualification)}
                className={styles.input}
              />
            </label>
            {errors.qualification && (
              <span className={styles.errorText} role="alert">
                {errors.qualification}
              </span>
            )}
          </div>

          <div className={styles.programBlock} data-form-stagger>
            <label htmlFor="enroll-program" className={styles.programLabel}>
              <Compass size={13} aria-hidden="true" />
              Select Creative Program
            </label>
            <div className={styles.selectWrap}>
              <select
                id="enroll-program"
                value={program}
                onMouseDown={() => onRobotMessage(INTERACTION_MESSAGES.dropdownOpen)}
                onChange={(e) => handleProgramChange(e.target.value)}
                className={styles.select}
              >
                {courses.map((c) => (
                  <option key={c.art} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
              <span className={styles.chevron} aria-hidden="true">
                <ChevronDown size={15} />
              </span>
            </div>
          </div>

          {apiError && (
            <p className={styles.apiError} role="alert">
              {apiError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={styles.submitBtn}
            data-form-stagger
          >
            {isSubmitting ? "SENDING APPLICATION..." : "SUBMIT APPLICATION"}
            <Send size={15} aria-hidden="true" />
          </button>

          <p className={styles.confidential} data-form-stagger>
            <Lock size={13} aria-hidden="true" />
            Your information is confidential and will only be used for GAA admissions.
          </p>
        </form>
      )}
    </div>
  );
}
