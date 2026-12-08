export type ArtworkFormat = "portrait";

export type StudentDiscipline =
  | "Film Poster"
  | "Graphic Design"
  | "UI/UX Design"
  | "3D Artwork"
  | "Digital Illustration";

export interface StudentWork {
  id: string;
  title: string;
  shortTitle: string;
  student: string;
  course: string;
  discipline: StudentDiscipline;
  format: ArtworkFormat;
  image: string;
  rotation: number;
  /** Desktop percentage coordinates: continuous overlapping chain with no gaps */
  pos: { left: string; top: string; width: string; zIndex: number };
  showOnTablet?: boolean;
  handNote?: {
    text: string;
    placement: "top" | "bottom";
  };
  description: string;
}

export const studentWorks: StudentWork[] = [
  {
    id: "work-peek-left",
    title: "Botanical Editorial Print",
    shortTitle: "Botanical",
    student: "Nikhil Joseph",
    course: "Graphic Design + UI/UX With AI",
    discipline: "Graphic Design",
    format: "portrait",
    image: "/course-prints/pear-study.webp",
    rotation: 2,
    pos: { left: "-4%", top: "24%", width: "clamp(200px, 18vw, 290px)", zIndex: 1 },
    showOnTablet: false,
    description:
      "Contemporary editorial print composition exploring organic stillness, negative space, and subtle color contrast.",
  },
  {
    id: "work-front-left",
    title: "Solstice Indie Film Festival",
    shortTitle: "Solstice",
    student: "Aryan Menon",
    course: "Film Poster Design",
    discipline: "Film Poster",
    format: "portrait",
    image: "/showcase/poster-neon.jpg",
    rotation: -2,
    pos: { left: "4%", top: "30%", width: "clamp(200px, 18vw, 290px)", zIndex: 3 },
    showOnTablet: true,
    description:
      "Minimalist Swiss-modernist key art exploring geometric sunlight, dramatic silhouette contrast, and tactile print grain.",
  },
  {
    id: "work-back-left",
    title: "Kinetic Loop Sculpture",
    shortTitle: "Kinetic 3D",
    student: "Rohan Thomas",
    course: "Graphic Design + 3D With AI",
    discipline: "3D Artwork",
    format: "portrait",
    image: "/course-prints/loop-sculpture.webp",
    rotation: 1.5,
    pos: { left: "18%", top: "10%", width: "clamp(200px, 18vw, 290px)", zIndex: 2 },
    showOnTablet: true,
    description:
      "Sculptural 3D form study balancing organic curvature, studio softbox reflections, and tactile surface shading.",
  },
  {
    id: "work-center-hero",
    title: "Bauhaus Risograph Zine",
    shortTitle: "Riso Zine",
    student: "Megha Varma",
    course: "Graphic Design + UI/UX With AI",
    discipline: "Graphic Design",
    format: "portrait",
    image: "/showcase/graphic-zine.jpg",
    rotation: -3,
    pos: { left: "34%", top: "22%", width: "clamp(200px, 18vw, 290px)", zIndex: 4 },
    showOnTablet: true,
    description:
      "Layered risograph print series experimenting with halftone dot grids, overprinted primary inks, and geometric rhythm.",
  },
  {
    id: "work-right-mid",
    title: "Pastel Atelier Dreams",
    shortTitle: "Atelier",
    student: "Diya Krishnan",
    course: "Graphic Design + 3D With AI",
    discipline: "Digital Illustration",
    format: "portrait",
    image: "/showcase/digital-dream.jpg",
    rotation: 2.5,
    pos: { left: "50%", top: "12%", width: "clamp(200px, 18vw, 290px)", zIndex: 3 },
    showOnTablet: true,
    description:
      "Surreal digital illustration combining floating ceramic forms, iridescent glass spheres, and sunlit botanical stems.",
  },
  {
    id: "work-right-front",
    title: "Midnight Harbour Key Art",
    shortTitle: "Harbour",
    student: "Faisal Rahman",
    course: "Film Poster Design",
    discipline: "Film Poster",
    format: "portrait",
    image: "/course-prints/film-course.jpg",
    rotation: -2.5,
    pos: { left: "66%", top: "28%", width: "clamp(200px, 18vw, 290px)", zIndex: 5 },
    showOnTablet: true,
    description:
      "Atmospheric theatrical poster study featuring layered photo compositing, rim lighting, and custom title hierarchy.",
  },
  {
    id: "work-peek-right",
    title: "Golden Arches Lookdev",
    shortTitle: "Arches 3D",
    student: "Devika Nair",
    course: "Graphic Design + 3D With AI",
    discipline: "3D Artwork",
    format: "portrait",
    image: "/showcase/spatial-render.jpg",
    rotation: 3,
    pos: { left: "82%", top: "14%", width: "clamp(200px, 18vw, 290px)", zIndex: 2 },
    showOnTablet: false,
    description:
      "Architectural 3D spatial study rendered with matte ceramic arches, warm golden-hour shadows, and chrome reflections.",
  },
];
