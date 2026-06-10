import type { Config } from "tailwindcss";

// Tailwind is used for LAYOUT ONLY (spacing, flex, grid, sizing).
// All color, type, and surface treatment comes from the Bedrock token layer
// in globals.css — not from Tailwind's default palette. We deliberately do not
// extend a color theme here so nothing pulls a non-Bedrock color by accident.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        // Everything is square except buttons/inputs, which get exactly 2px.
        none: "0",
        sm: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
