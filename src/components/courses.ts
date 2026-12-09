export const courses = [
  {
    num: "01",
    title: "Graphic Design + UI/UX With AI – Integration",
    category: "AI INTEGRATION",
    duration: "8 MONTHS",
    crashCourse: "8 Months of Training + 2-Month Internship at Yellowtooths",
    description:
      "Master high-fidelity interface design, design systems in Figma, generative AI prototyping, and user journey mapping with direct mentorship from commercial studio practitioners.",
    skills: ["UI/UX Design Systems", "Figma & Prototyping", "AI Generative Layouts", "User Research & Wireframing"],
    art: "uiux" as const,
    color: "#fffde7",
  },
  {
    num: "02",
    title: "Graphic Design + 3D With AI – Integration",
    category: "3D & SPATIAL",
    duration: "8 MONTHS",
    crashCourse: "8 Months of Training + 2-Month Internship at Yellowtooths",
    description:
      "Bridge traditional commercial graphic design with cutting-edge 3D spatial simulation, Blender, Cinema 4D, and AI-assisted procedural shaders and lighting.",
    skills: ["3D Spatial Modeling", "Cinema 4D & Blender", "AI Texture Synthesis", "Atmospheric Lighting & Shading"],
    art: "spatial" as const,
    color: "#e3f2fd",
  },
  {
    num: "03",
    title: "Film Poster Design",
    category: "CINEMA KEY ART",
    duration: "3 MONTHS",
    crashCourse: "Crash Course: 3 Months",
    description:
      "Master the high-stakes art of cinematic key art, title typography, complex photo manipulation, and atmospheric lighting straight from Yellowtooths commercial studio workflows.",
    skills: ["Cinematic Key Art", "Complex Photo Compositing", "Atmospheric Lighting Rigs", "Custom Title Typography"],
    art: "film" as const,
    color: "#f1f8e9",
  },
  {
    num: "04",
    title: "Digital Marketing with AI Tools",
    category: "AI MARKETING & ADS",
    duration: "3 MONTHS",
    crashCourse: "Crash Course: 3 Months",
    description:
      "Master the full growth funnel: Meta and Google Performance Max ad architecture, AI-driven creative copywriting, viral social systems, and analytics-driven scaling.",
    skills: ["Meta & Google Ad Engines", "AI Content & Copy Systems", "Conversion Funnel Design", "Social Growth Architecture"],
    art: "marketing" as const,
    color: "#f3e5f5",
  },
] as const;

export type Course = (typeof courses)[number];
  