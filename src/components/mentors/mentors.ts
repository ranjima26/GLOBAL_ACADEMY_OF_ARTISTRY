export interface Mentor {
  id: string;
  number: string;
  name: string;
  designation: string;
  expertise: string;
  image: string;
  quote: string;
  description: string;
  profileUrl: string;
  accent: string;
}

export const mentors: Mentor[] = [
  {
    id: "creative-direction",
    number: "01",
    name: "Ancy",
    designation: "Creative Direction",
    expertise: "Brand Identity & Cinema Key Art",
    image: "/mentors/mentor-1.svg",
    quote: "Learn. Create. Inspire. Great visual storytelling begins when every shape earns its place.",
    description:
      "Placeholder mentor profile — guides students through commercial key art, typographic hierarchy, and studio-grade visual direction.",
    profileUrl: "#contact",
    accent: "#FFC12B",
  },
  {
    id: "uiux-ai",
    number: "02",
    name: "Christina",
    designation: "UI/UX & AI Systems",
    expertise: "Product Architecture & Generative Design",
    image: "/mentors/mentor-2.svg",
    quote: "AI accelerates the draft, but human taste and empathy decide what actually ships.",
    description:
      "Placeholder mentor profile — mentors cohorts on Figma design systems, generative prototyping, and human-centered product craft.",
    profileUrl: "#contact",
    accent: "#0994C6",
  },
  {
    id: "3d-spatial",
    number: "03",
    name: "Maria",
    designation: "3D & Spatial Art",
    expertise: "Blender, Cinema 4D & Lookdev",
    image: "/mentors/mentor-3.svg",
    quote: "Light is the real sculptor in 3D—learn how shadow behaves and every form comes alive.",
    description:
      "Placeholder mentor profile — teaches spatial modeling, procedural shaders, and atmospheric lighting for modern visual production.",
    profileUrl: "#contact",
    accent: "#73BD5E",
  },
  {
    id: "motion-marketing",
    number: "04",
    name: "Lakshmi",
    designation: "Motion & Growth",
    expertise: "Kinetic Type & AI Campaign Systems",
    image: "/mentors/mentor-4.svg",
    quote: "Timing is emotion. Two frames of stillness can say more than a hundred frames of spectacle.",
    description:
      "Placeholder mentor profile — leads rhythm-driven motion studies, title sequences, and creative growth systems.",
    profileUrl: "#contact",
    accent: "#FFC12B",
  },
];
