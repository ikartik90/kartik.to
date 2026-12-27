import { defineSemanticTokens } from "@pandacss/dev";
import { MIX_SPACE } from "./color-mix";
import { HOUR_GLOWS } from "./hours";
import { byLook } from "./looks";

// Two layers. Primitives are numbered scales, or `highlight`, and are all that changes with the look.
// System tokens are named for role, component, variant and state, and stand on primitives; components use only these.

type Step = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

const slate = (step: Step) => `{colors.slate.${step}}`;
const base = (step: Step) => `{colors.base.${step}}`;
/** A primitive that steps each look's grey alike. */
const step = (shade: Step) => byLook(slate(shade), base(shade));

const alpha = (color: string, percent: number) =>
  `color-mix(in ${MIX_SPACE}, var(--colors-${color}) ${percent}%, transparent)`;

const HAIRLINE = alpha("slate-500", 25);

const system = (value: string) => ({ value });

export const semanticTokens = defineSemanticTokens({
  colors: {
    bg: {
      // Primitives: the surface scale, 0 the canvas.
      0: step(50),
      1: step(100),
      2: step(200),
      3: step(300),
      4: byLook(slate(400), base(400)),
      highlight: byLook("{colors.pink.100}", "{colors.sky.100}"),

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
        default: byLook(alpha("ink-highlight", 15), "{colors.bg.highlight}"),
      },
      selection: system("{colors.bg.highlight}"),
      // Laid with `background`, never `backgroundColor`: a gradient in the current look, flat in Newline's.
      emphasis: byLook(
        "linear-gradient(135deg, {colors.orange.200} 0%, {colors.pink.400} 60%)",
        "linear-gradient({colors.sky.500} 0 0)",
      ),
      // The gradient hero's, laid with `background` too.
      hour: HOUR_GLOWS,
      // The chip a list's number stands on; Newline's stand on nothing.
      listMarker: byLook("{colors.bg.1}", "transparent"),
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
        default: byLook(alpha("bg-1", 75), alpha("bg-1", 60)),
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
      1: byLook(slate(700), base(800)),
      2: byLook(slate(500), base(700)),
      3: byLook(slate(500), base(600)),
      4: byLook(
        "color-mix(in srgb, {colors.slate.600} 50%, {colors.slate.100})",
        base(500),
      ),
      highlight: byLook("{colors.pink.400}", "{colors.sky.500}"),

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
        "{colors.bg.emphasis}",
        "linear-gradient({colors.base.700} 0 0)",
      ),
      code: {
        primary: byLook("{colors.pink.400}", "{colors.sky.500}"),
        secondary: byLook("{colors.orange.200}", base(600)),
      },
      button: {
        secondary: { default: system("{colors.ink.2}") },
        accent: { default: system("{colors.ink.highlight}") },
      },
      field: {
        default: byLook(slate(700), base(800)),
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
      0: byLook(HAIRLINE, base(100)),
      1: byLook(HAIRLINE, base(200)),
      2: byLook(HAIRLINE, base(300)),
      highlight: system("{colors.ink.highlight}"),
    },

    border: {
      divider: system("{colors.divider.0}"),
      progress: system("{colors.divider.highlight}"),
      // Newline outlines no picture.
      imageOutline: byLook(
        "color-mix(in var(--mix-space), {colors.slate.900} 10%, transparent)",
        "transparent",
      ),
      field: {
        default: system("{colors.divider.2}"),
        selected: system(alpha("divider-highlight", 25)),
        focus: system(alpha("divider-highlight", 25)),
      },
    },

    outline: { focus: system("{colors.divider.highlight}") },

    shadow: {
      ink: byLook(slate(900), base(900)),
      // What a floating sheet casts; in Newline's look, the colour of the canvas it floats over.
      sheet: byLook(alpha("shadow-ink", 12), "{colors.bg.0}"),
    },

    // Light and dark shades, for words over a picture that needs one or the other.
    pinned: {
      light: {
        sheet: byLook(slate(100), base(100)),
        ink: byLook(slate(900), base(900)),
      },
      dark: {
        sheet: byLook(slate(800), base(800)),
        ink: byLook(slate(50), base(50)),
      },
    },

    // Cosmic Track's three colours, in its order.
    cosmic: {
      1: system("{colors.cosmic.pink}"),
      2: system("{colors.cosmic.cyan}"),
      3: system("{colors.cosmic.yellow}"),
    },
  },

  fonts: {
    sans: byLook("{fonts.switzer}", "{fonts.overusedGrotesk}"),
    // An article's prose.
    serif: byLook("{fonts.switzer}", "{fonts.ebGaramond}"),
  },

  // Each part's corner. A part named here takes its own, and anything else a step.
  radii: {
    button: byLook("{radii.md}", "{radii.lg}"),
    iconButton: byLook("{radii.sm}", "{radii.xl}"),
    // Half the 40px button: a circle, or a squircle as round.
    roundButton: byLook("{radii.full}", "{radii.xxl}"),
    field: byLook("{radii.sm}", "{radii.lg}"),
    row: byLook("{radii.sm}", "{radii.lg}"),
    card: byLook("{radii.md}", "{radii.lg}"),
    // Concentric with the icon buttons inside it.
    toolbar: byLook("{radii.md}", "{radii.xl}"),
    popover: byLook("{radii.md}", "{radii.xl}"),
    dialog: byLook("{radii.md}", "{radii.xl}"),
  },

  // Control heights. Newline's look has one for every control that stands alone.
  sizes: {
    toolbar: byLook("{spacing.4xl}", "{spacing.3xl}"),
    button: byLook("{spacing.4xl}", "{spacing.3xl}"),
    inputSm: byLook("{sizes.toolbarButton}", "{spacing.3xl}"),
    input: byLook("{spacing.4xl}", "{spacing.3xl}"),
    inputLg: byLook("calc({spacing.4xl} + {spacing.md})", "{spacing.3xl}"),
    // A properties-panel row's action column, sized to the button it holds open.
    propertyRowAction: { value: "{sizes.inputSm}" },
    // The row plus the panel's inset on both sides.
    propertiesPanelWidth: {
      value:
        "calc({sizes.propertyRowLabel} + {sizes.propertyRowField} + {sizes.propertyRowAction} + 2 * {spacing.md} + 2 * {spacing.lg})",
    },
  },

  borderWidths: {
    divider: byLook("0.5px", "1px"),
  },
});
