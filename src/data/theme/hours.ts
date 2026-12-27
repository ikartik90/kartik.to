/** A glow rising from under the box's foot. */
const glow = (shape: string, stops: string[]) => ({
  value: `radial-gradient(${shape}, ${stops.join(", ")})`,
});

/** The gradient hero's glow at each time of day (`HOURS`). Laid with `background`. */
export const HOUR_GLOWS = {
  preDawn: glow("103.24% 102.63% at 50% 102.63%", [
    "oklch(0.5957 0.2156 267.64)",
    "oklch(0.6550 0.1664 280.00) 9.84%",
    "oklch(0.7352 0.1735 305.63) 20.83%",
    "oklch(0.8507 0.0903 303.38) 34.13%",
    "oklch(0.9164 0.0493 303.57) 44.86%",
    "oklch(0.9780 0.0123 301.29) 58.59%",
    "oklch(0.9844 0.0045 258.32)",
  ]),
  sunrise: glow("103.24% 99.15% at 50% 104.6%", [
    "oklch(0.7329 0.1851 309.35)",
    "oklch(0.7829 0.1407 357.30) 15.77%",
    "oklch(0.8671 0.1173 76.64) 30.62%",
    "oklch(0.8995 0.0884 77.37) 38.04%",
    "oklch(0.9637 0.0315 78.17) 50.11%",
    "oklch(1 0 0) 63.1%",
    "oklch(0.9936 0.0017 247.84) 77.95%",
    "oklch(0.9844 0.0045 258.32) 98.81%",
  ]),
  daytime: glow("103.44% 104.98% at 50% 104.98%", [
    "oklch(0.5390 0.1506 249.49) 1.33%",
    "oklch(0.7083 0.1120 244.64) 15.71%",
    "oklch(0.8694 0.0665 250.65) 33.15%",
    "oklch(0.9328 0.0333 250.99) 45%",
    "oklch(0.9844 0.0045 258.32) 60%",
  ]),
  dusk: glow("103.44% 103.2% at 50% 104.51%", [
    "oklch(0.8235 0.1427 70.82)",
    "oklch(0.8470 0.0996 80.16) 16.73%",
    "oklch(0.8694 0.0665 250.65) 33.03%",
    "oklch(0.9219 0.0392 249.44) 43.38%",
    "oklch(0.9923 0.0042 236.49) 59.16%",
    "oklch(0.9965 0.0017 247.84) 76.24%",
    "oklch(0.9844 0.0045 258.32)",
  ]),
  sunset: glow("103.69% 100% at 50% 100%", [
    "oklch(0.8018 0.1231 47.50)",
    "oklch(0.7762 0.1345 10.90) 15.52%",
    "oklch(0.8193 0.1229 310.58) 30.09%",
    "oklch(0.9105 0.0565 308.31) 45.72%",
    "oklch(0.9518 0.0302 309.08) 54.96%",
    "oklch(0.9844 0.0045 258.32) 88.16%",
  ]),
  night: glow("103.37% 106.48% at 50% 106.48%", [
    "oklch(0.9936 0.0017 247.84) 1.11%",
    "oklch(0.5734 0.1901 279.94) 28.73%",
    "oklch(0.4412 0.1823 279.59) 45.76%",
    "oklch(0.3279 0.1468 277.99) 63.37%",
    "oklch(0.2909 0.1170 275.08) 78.67%",
    "oklch(0.2561 0.0843 270.01)",
  ]),
};

/** How one glow gives way to another, and the words over it with it. */
export const HOUR_CHANGE = "1.2s cubic-bezier(0.65, 0, 0.35, 1)";

const light = (percent: number) =>
  `color-mix(in var(--mix-space), var(--colors-pinned-dark-ink) ${percent}%, transparent)`;

/** What stands on the night glow is inked light, its fills a veil of the same light. */
export const NIGHT = {
  color: "var(--colors-ink-body)",
  "--colors-ink-title": "var(--colors-pinned-dark-ink)",
  "--colors-ink-body": light(90),
  "--colors-ink-paragraph": light(85),
  "--colors-bg-sheet": light(15),
  "--colors-bg-field-hover": light(15),
  "--colors-bg-field-pressed": light(25),
  "--colors-bg-field-selected": light(30),
  "--colors-border-divider": light(15),
  "--colors-outline-focus": "var(--colors-pinned-dark-ink)",
};
