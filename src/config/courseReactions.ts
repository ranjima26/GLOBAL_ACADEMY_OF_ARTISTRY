import type { CourseReaction } from "@/types/robot";

export const COURSE_REACTIONS: Record<string, CourseReaction> = {
  marketing: {
    courseKey: "marketing",
    courseTitle: "Digital Marketing with AI Tools",
    message: {
      id: "course-marketing",
      text: "Awesome! Explore digital marketing and discover how AI can power your creative strategies.",
      expression: "excited",
      animation: "pointFloating",
      duration: 5200,
      priority: 2,
      floatingObjects: ["chart", "sparkle"],
      nextState: "idle",
      tone: "yellow",
    },
  },
  film: {
    courseKey: "film",
    courseTitle: "Film Poster Design",
    message: {
      id: "course-film",
      text: "Great choice! Let's turn cinematic ideas into powerful visual stories.",
      expression: "excited",
      animation: "pointFloating",
      duration: 5000,
      priority: 2,
      floatingObjects: ["clapperboard", "sparkle"],
      nextState: "idle",
      tone: "light",
    },
  },
  spatial: {
    courseKey: "spatial",
    courseTitle: "Graphic Design + 3D With AI – Integration",
    message: {
      id: "course-spatial",
      text: "Love it! Get ready to explore graphic design, 3D artistry and AI-powered creativity.",
      expression: "excited",
      animation: "openArms",
      duration: 5200,
      priority: 2,
      floatingObjects: ["cube", "sparkle"],
      nextState: "idle",
      tone: "yellow",
    },
  },
  uiux: {
    courseKey: "uiux",
    courseTitle: "Graphic Design + UI/UX With AI – Integration",
    message: {
      id: "course-uiux",
      text: "Fantastic! Create beautiful and meaningful digital experiences.",
      expression: "happy",
      animation: "pointFloating",
      duration: 5000,
      priority: 2,
      floatingObjects: ["uiCard", "cursor"],
      nextState: "idle",
      tone: "light",
    },
  },
};
