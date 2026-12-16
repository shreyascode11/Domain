import type { Chapter } from "./levels";

/** The look of each chapter's world: sky, light, haze and scenery. */
export type Biome = {
  skyTop: string;
  skyMid: string;
  horizon: string;
  sun: string;
  sunIntensity: number;
  sunDir: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  fog: string;
  sea: string;
  seaGlow: string;
  ridgeNear: string;
  ridgeFar: string;
  rock: string;
  grass: string;
  accent: string;
  exposure: number;
  /** Bits of this chapter's language, drifting in the far sky. */
  glyphs: string[];
};

export const BIOMES: Record<Chapter["biome"], Biome> = {
  // HTML — a fresh blue morning over a turquoise sea of cloud.
  meadow: {
    skyTop: "#16307a",
    skyMid: "#3b7fd4",
    horizon: "#a5f3d4",
    sun: "#fff3d1",
    sunIntensity: 3.0,
    sunDir: [-0.55, 0.75, 0.6],
    hemiSky: "#c4ecff",
    hemiGround: "#2f5a2a",
    fog: "#4f93c4",
    sea: "#2c64a8",
    seaGlow: "#9ff2ff",
    ridgeNear: "#2c6656",
    ridgeFar: "#4a87a6",
    rock: "#57507a",
    grass: "#62c23c",
    accent: "#58cc02",
    exposure: 1.0,
    glyphs: ["</>", "<div>", "<p>", "<a>", "<ul>", "<h1>", "<li>", "<img>"],
  },
  // CSS — a candy sunset over rose-coloured cloud.
  desert: {
    skyTop: "#241f6b",
    skyMid: "#b84d8e",
    horizon: "#ffb36b",
    sun: "#ffdcaa",
    sunIntensity: 3.1,
    sunDir: [0.5, 0.6, 0.62],
    hemiSky: "#ffd3c4",
    hemiGround: "#62283a",
    fog: "#b85f7e",
    sea: "#933f70",
    seaGlow: "#ffbf8f",
    ridgeNear: "#6e2f52",
    ridgeFar: "#a64f7a",
    rock: "#8a4a44",
    grass: "#f0a94e",
    accent: "#3fd2fa",
    exposure: 1.0,
    glyphs: ["{ }", ".class", "#id", "px", "rem", "color:", "margin", "%"],
  },
  // Flexbox — amber twilight over a violet canyon.
  canyon: {
    skyTop: "#121646",
    skyMid: "#55378a",
    horizon: "#ff8f45",
    sun: "#ffc27e",
    sunIntensity: 2.9,
    sunDir: [-0.6, 0.45, 0.66],
    hemiSky: "#ffcaa4",
    hemiGround: "#2c1838",
    fog: "#6c437e",
    sea: "#452c74",
    seaGlow: "#ffa04f",
    ridgeNear: "#38214f",
    ridgeFar: "#63386f",
    rock: "#6a3a3c",
    grass: "#f0962e",
    accent: "#ff9f1c",
    exposure: 1.0,
    glyphs: ["flex", "gap", "row", "wrap", "<->", "center", "1fr", "grow"],
  },
  // JavaScript — a crystal night.
  crystal: {
    skyTop: "#070b24",
    skyMid: "#23245e",
    horizon: "#6a4bc4",
    sun: "#bfd4ff",
    sunIntensity: 2.4,
    sunDir: [0.45, 0.7, 0.55],
    hemiSky: "#8fa8ff",
    hemiGround: "#1a1238",
    fog: "#2b2a5e",
    sea: "#3b3480",
    seaGlow: "#7f6bff",
    ridgeNear: "#241f4d",
    ridgeFar: "#3a3378",
    rock: "#3a3558",
    grass: "#4fd1c5",
    accent: "#c084fc",
    exposure: 1.1,
    glyphs: ["=>", "( )", "let", "[ ]", "===", "if", "fn()", "{ }"],
  },
};
