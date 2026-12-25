import { defineSemanticTokens } from "@pandacss/dev";
import { byLook, byLookOnly } from "./looks";

// Two layers. Primitives are numbered scales, or `highlight`, and are all that changes with the theme or the look.
// System tokens are named for role, component, variant and state, and stand on primitives; components use only these.

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
type Step = (typeof STEPS)[number];

const slate = (step: Step) => `{colors.slate.${step}}`;
const base = (step: Step) => `{colors.base.${step}}`;
/** The shade as far from the other end of the palette: 50 is 900, 100 is 800. */
const mirror = (step: Step) => STEPS[STEPS.length - 1 - STEPS.indexOf(step)];

/** A primitive that steps each look's grey alike, a shade in light mirroring its dark twin. */
const step = (light: Step, dark: Step = mirror(light)) =>
  byLook([slate(light), slate(dark)], [base(light), base(dark)]);

const alpha = (color: string, percent: number) =>
  `color-mix(in srgb, var(--colors-${color}) ${percent}%, transparent)`;

const HAIRLINE = [alpha("slate-500", 25), alpha("slate-500", 50)] as const;

const system = (value: string) => ({ value });

export const semanticTokens = defineSemanticTokens({
  colors: {
    bg: {
      // Primitives: the surface scale, 0 the canvas.
      0: step(50),
      1: step(100),
      2: step(200),
      3: step(300),
      4: byLook([slate(400), slate(500)], [base(400), base(500)]),
      highlight: byLook(
        ["{colors.pink.100}", "{colors.orange.800}"],
        ["{colors.sky.100}", "{colors.sky.800}"],
      ),

      // System tokens. Those a surface steps up (`level`, in `levels.ts`) are written here as they stand on the canvas.
      canvas: system("{colors.bg.0}"),
      sheet: system("{colors.bg.1}"),
      notice: system("{colors.bg.1}"),
      // A faint fill over a sheet that isn't a step of its own.
      wash: system(alpha("bg-4", 25)),
      // The dotted ground under the case studies' figures.
      dots: system(alpha("bg-4", 40)),
      // A tint in the current look, so it shows whatever it lies on.
      mark: {
        default: byLook(
          [alpha("ink-highlight", 15), alpha("ink-highlight", 15)],
          ["{colors.bg.highlight}", "{colors.bg.highlight}"],
        ),
      },
      selection: system("{colors.bg.highlight}"),
      // Laid with `background`, never `backgroundColor`: a gradient in the current look, flat in Newline's.
      emphasis: byLook(
        [
          "linear-gradient(135deg, {colors.orange.200} 0%, {colors.pink.400} 60%)",
          "linear-gradient(135deg, {colors.pink.400} 0%, {colors.orange.200} 60%)",
        ],
        [
          "linear-gradient({colors.sky.500} 0 0)",
          "linear-gradient({colors.sky.400} 0 0)",
        ],
      ),
      // The chip a list's number stands on; Newline's stand on nothing.
      listMarker: byLookOnly("{colors.bg.1}", "transparent"),
      button: {
        secondary: {
          default: system("{colors.bg.1}"),
          hover: system("{colors.bg.2}"),
        },
        accent: {
          default: system(alpha("ink-highlight", 15)),
          hover: system(alpha("ink-highlight", 25)),
        },
      },
      // A chip over a picture, paired with a backdrop blur.
      glass: {
        default: byLook(
          [alpha("bg-1", 75), alpha("bg-1", 75)],
          [alpha("bg-1", 60), alpha("bg-1", 60)],
        ),
        hover: system("{colors.bg.sheet}"),
      },
      shell: { default: system("{colors.bg.1}") },
      field: {
        default: system("{colors.bg.1}"),
        hover: system("{colors.bg.1}"),
        pressed: system("{colors.bg.2}"),
        // Opaque, so a selection never compounds with the range band; `selectedVeil` is the translucent twin.
        selected: system("{colors.bg.highlight}"),
        // For a tile's photo, which must stay visible under the wash.
        selectedVeil: system(alpha("ink-highlight", 15)),
        focus: system("{colors.bg.highlight}"),
      },
      // Rows in a popover that already stands on the highlight.
      option: {
        hover: system(alpha("ink-highlight", 10)),
        selected: system(alpha("ink-1", 15)),
      },
      // 5%: they lie over cells already painting their selection.
      calendar: {
        marquee: system(alpha("ink-highlight", 5)),
        range: system(alpha("ink-highlight", 5)),
      },
    },

    ink: {
      // Primitives: 0 the strongest.
      0: step(900),
      1: byLook([slate(700), slate(100)], [base(800), base(100)]),
      2: byLook([slate(500), slate(400)], [base(700), base(200)]),
      3: byLook([slate(500), slate(400)], [base(600), base(300)]),
      4: byLook(
        [
          "color-mix(in srgb, {colors.slate.600} 50%, {colors.slate.100})",
          "color-mix(in srgb, {colors.slate.400} 50%, {colors.slate.800})",
        ],
        [base(500), base(400)],
      ),
      highlight: byLook(
        ["{colors.pink.400}", "{colors.orange.200}"],
        ["{colors.sky.500}", "{colors.sky.400}"],
      ),

      title: system("{colors.ink.0}"),
      body: system("{colors.ink.1}"),
      paragraph: system("{colors.ink.2}"),
      logo: system("{colors.ink.2}"),
      error: system("{colors.ink.highlight}"),
      link: { default: system("{colors.ink.highlight}") },
      mark: { default: system("{colors.ink.highlight}") },
      // What the page picks out in the highlight that no component names: a status dot, a figure, a lit card.
      accent: { default: system("{colors.ink.highlight}") },
      // Laid with `background`, as `bg.emphasis` is.
      listMarker: byLook(
        ["{colors.bg.emphasis}", "{colors.bg.emphasis}"],
        [
          "linear-gradient({colors.base.700} 0 0)",
          "linear-gradient({colors.base.200} 0 0)",
        ],
      ),
      code: {
        primary: byLook(
          ["{colors.pink.400}", "{colors.pink.400}"],
          ["{colors.sky.500}", "{colors.sky.400}"],
        ),
        secondary: byLook(
          ["{colors.orange.200}", "{colors.orange.200}"],
          [base(600), base(300)],
        ),
      },
      button: {
        secondary: { default: system("{colors.ink.2}") },
        accent: { default: system("{colors.ink.highlight}") },
      },
      field: {
        default: byLook([slate(700), slate(400)], [base(800), base(100)]),
        muted: system("{colors.ink.4}"),
        placeholder: system(alpha("ink-field-default", 25)),
        selected: system("{colors.ink.highlight}"),
        focus: system("{colors.ink.highlight}"),
        placeholderFocus: system(alpha("ink-highlight", 25)),
      },
    },

    // Primitives: in Newline's look each a shade past the surface step of its number; in the current one a hairline that
    // lets its ground through, so one strength does for every step.
    divider: {
      0: byLook(HAIRLINE, [base(100), base(800)]),
      1: byLook(HAIRLINE, [base(200), base(700)]),
      2: byLook(HAIRLINE, [base(300), base(600)]),
      highlight: system("{colors.ink.highlight}"),
    },

    border: {
      divider: system("{colors.divider.0}"),
      progress: system("{colors.divider.highlight}"),
      // Newline outlines no picture.
      imageOutline: byLook(
        [
          "color-mix(in srgb, {colors.slate.900} 10%, transparent)",
          "color-mix(in srgb, {colors.slate.50} 10%, transparent)",
        ],
        ["transparent", "transparent"],
      ),
      field: {
        default: system("{colors.divider.2}"),
        selected: system(alpha("divider-highlight", 25)),
        focus: system(alpha("divider-highlight", 25)),
      },
    },

    outline: { focus: system("{colors.divider.highlight}") },

    shadow: {
      ink: byLookOnly(slate(900), base(900)),
      // What a floating sheet casts; in Newline's look, the colour of the canvas it floats over.
      sheet: byLook(
        [alpha("shadow-ink", 12), alpha("shadow-ink", 12)],
        ["{colors.bg.0}", "{colors.bg.0}"],
      ),
    },

    // One theme's shades whatever the page's, for words over a picture that keeps its own.
    pinned: {
      light: {
        sheet: byLookOnly(slate(100), base(100)),
        ink: byLookOnly(slate(900), base(900)),
      },
      dark: {
        sheet: byLookOnly(slate(800), base(800)),
        ink: byLookOnly(slate(50), base(50)),
      },
    },

    // Cosmic Track's three colours in its order, each theme's own, as the published preset pairs them.
    cosmic: {
      1: {
        value: { base: "{colors.pink.400}", _dark: "{colors.cosmic.green}" },
      },
      2: {
        value: {
          base: "{colors.cosmic.cyan}",
          _dark: "{colors.cosmic.violet}",
        },
      },
      3: {
        value: { base: "{colors.cosmic.yellow}", _dark: "{colors.orange.200}" },
      },
    },
  },

  fonts: {
    sans: byLookOnly("{fonts.switzer}", "{fonts.overusedGrotesk}"),
    // An article's prose.
    serif: byLookOnly("{fonts.switzer}", "{fonts.ebGaramond}"),
  },

  // Each part's corner. A part named here takes its own, and anything else a step.
  radii: {
    button: byLookOnly("{radii.md}", "{radii.lg}"),
    iconButton: byLookOnly("{radii.sm}", "{radii.xl}"),
    // Half the 40px button: a circle, or a squircle as round.
    roundButton: byLookOnly("{radii.full}", "{radii.xxl}"),
    field: byLookOnly("{radii.sm}", "{radii.lg}"),
    row: byLookOnly("{radii.sm}", "{radii.lg}"),
    card: byLookOnly("{radii.md}", "{radii.lg}"),
    toolbar: byLookOnly("{radii.md}", "{radii.lg}"),
    popover: byLookOnly("{radii.md}", "{radii.xl}"),
    dialog: byLookOnly("{radii.md}", "{radii.3xl}"),
  },

  borderWidths: {
    divider: byLookOnly("0.5px", "1px"),
  },
});
