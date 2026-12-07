export const PRELOADER_CONFIG = {
  logoSrc: "/images/gaa-preloader-logo.webp",
  sessionKey: "gaa_preloader_seen",
  onlyFirstVisitInSession: false,
  assetTimeoutMs: 5500,

  colors: {
    yellow: "#FFC332",
    green: "#70BF60",
    blue: "#1593C4",
    initialBg: "#FAF9F5",
    finalBg: "#101010",
    track: "#222222",
    counter: "#181817",
  },

  // Timeline timings in seconds
  timings: {
    initialHold: 0.15,       // 0.0 - 0.15s
    loadingDuration: 1.4,    // 0.15 - 1.55s
    completeHold: 0.15,      // 1.55 - 1.7s
    lineRotation: 0.9,
    yellowExpansion: 0.4,    // 5.7 - 6.1s
    greenExpansion: 0.5,     // 5.9 - 6.4s
    blueExpansion: 0.5,      // 6.1 - 6.6s
    darkExpansion: 0.5,      // 6.4 - 6.9s
    logoReveal: 0.7,         // 6.9 - 7.6s
    logoHold: 0.6,           // 7.6 - 8.2s
    homepageReveal: 0.8,     // 8.2 - 9.0s
  },

  easings: {
    progress: "power2.inOut",
    rotation: "expo.inOut",
    expansion: "expo.inOut",
    logoReveal: "power3.out",
    curtain: "expo.inOut",
  },

  criticalAssets: [
    "/images/gaa-preloader-logo.webp",
    "/academy-exhibition.svg",
    "/gaa_logo_mark.png",
    "/course-prints/uiux-course.jpg",
    "/course-prints/spatial-course.jpg",
    "/course-prints/film-course.jpg",
    "/course-prints/marketing-course.jpg",
  ],
} as const;
