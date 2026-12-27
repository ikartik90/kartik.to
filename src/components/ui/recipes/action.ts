import { defineRecipe } from "@pandacss/dev";

// Panda's `backdropFilter` emits only the -webkit- form; the raw key is what Chromium reads.
const frosted = {
  backdropFilter: "blur(token(spacing.md))",
  "-webkit-backdrop-filter": "blur(token(spacing.md))",
  "backdrop-filter": "blur(token(spacing.md))",
};

// The button link's look as a 40px circle.
const circle = {
  width: "token(spacing.4xl)",
  height: "token(spacing.4xl)",
  padding: "none",
  borderRadius: "roundButton",
};

export const action = defineRecipe({
  className: "action",
  description:
    "The shared look of Button and Link: a filled chip, an icon button or an inline link (`variant`), with `emphasis` and `size`.",
  base: {
    cursor: "pointer",
    border: "none",
    appearance: "none",
    textDecoration: "none",
    // A flex/grid parent's `stretch` would otherwise pull the control across the cross axis.
    width: "fit-content",
    transition:
      "transform 100ms ease, background-color 150ms ease, color 150ms ease",
    _active: { transform: "scale(0.97)" },
    _disabled: {
      opacity: 0.5,
      cursor: "not-allowed",
      pointerEvents: "none",
    },
    "& svg": {
      width: "token(spacing.xxl)",
      height: "token(spacing.xxl)",
      flexShrink: 0,
      display: "block",
      // WebKit places an inline SVG on whole CSS px but snaps the button's fill to device px, so at a
      // fractional y the glyph sat a device pixel off the circle's centre. A transform snaps both alike.
      transform: "translate(0)",
    },
    "& svg path[stroke]": { stroke: "currentColor" },
    "& svg path[fill]": { fill: "currentColor" },
    // Out of the flow over content (set by Button), so what passes under it can't show through.
    "&[data-floating]": frosted,
  },
  variants: {
    variant: {
      text: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "md",
        height: "token(sizes.button)",
        minWidth: "token(spacing.5xl)",
        paddingInline: "lg",
        borderRadius: "button",
        backgroundColor: "bg.button.secondary.default",
        color: "ink.button.secondary.default",
        textStyle: "bodyLarge",
        _hover: { backgroundColor: "bg.button.secondary.hover" },
      },
      icon: {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "sm",
        padding: "sm",
        borderRadius: "iconButton",
        color: "inherit",
        textStyle: "bodySmall",
        backgroundColor: "transparent",
        // Scoped to not-pressed: a bare `_hover` ties with the pressed rule, and Panda emits hover last.
        "&:not([aria-pressed='true']):is(:hover, [data-hover])": {
          backgroundColor: "bg.field.hover",
        },
        "&[aria-pressed='true']": {
          backgroundColor: "bg.field.selected",
          color: "ink.field.selected",
        },
        // A fill, not the base's scale, which drags the glyph off the pixel grid.
        _active: {
          transform: "none",
          backgroundColor: "bg.field.pressed",
        },
        "html[data-keyboard-focus] &:focus-visible": {
          boxShadow:
            "inset 0 0 0 1.5px var(--colors-outline-focus)",
        },
      },
      link: {
        display: "inline",
        padding: "none",
        background: "none",
        color: "ink.link.default",
        textStyle: "bodySmall",
        textDecoration: "underline",
        textUnderlineOffset: "3px",
        verticalAlign: "baseline",
        _active: { transform: "none" },
      },
    },
    // Empty: `secondary` is what `text` draws; the others are applied by the compounds below.
    emphasis: {
      secondary: {},
      tertiary: {},
      glass: {},
      accent: {},
    },
    // Empty: `md` is what `text` draws, `sm` its compound and `field` an icon's. Inert for `link`.
    size: {
      md: {},
      sm: {},
      field: {},
    },
    // Empty: `circle` is a compound. Inert for `text` and `link`; secondary and accent icons are always circles.
    shape: {
      square: {},
      circle: {},
    },
  },
  compoundVariants: [
    {
      variant: "text",
      emphasis: "accent",
      css: {
        backgroundColor: "bg.button.accent.default",
        color: "ink.button.accent.default",
        _hover: { backgroundColor: "bg.button.accent.hover" },
      },
    },
    {
      variant: "text",
      emphasis: "tertiary",
      // Compound styles land in a later layer, so they beat the `text` variant's own.
      css: {
        backgroundColor: "transparent",
        _hover: { backgroundColor: "bg.field.hover" },
      },
    },
    {
      variant: "icon",
      emphasis: ["secondary", "accent"],
      css: {
        ...circle,
        backgroundColor: "bg.button.secondary.default",
        color: "ink.button.secondary.default",
        _active: { transform: "scale(0.97)" },
      },
    },
    {
      variant: "icon",
      emphasis: "secondary",
      css: {
        "&:not([aria-pressed='true']):is(:hover, [data-hover])": {
          backgroundColor: "bg.button.secondary.hover",
        },
        _active: { backgroundColor: "bg.button.secondary.hover" },
      },
    },
    {
      variant: "icon",
      emphasis: "accent",
      // The secondary circle, filled with the brand colour under the pointer.
      css: {
        "&:not([aria-pressed='true']):is(:hover, [data-hover])": {
          backgroundColor: "bg.button.accent.hover",
          color: "ink.button.accent.default",
        },
        _active: { backgroundColor: "bg.button.accent.hover", color: "ink.button.accent.default" },
      },
    },
    {
      variant: "icon",
      shape: "circle",
      css: circle,
    },
    {
      variant: "icon",
      emphasis: "glass",
      css: {
        backgroundColor: "bg.glass.default",
        ...frosted,
        color: "ink.button.secondary.default",
        // Not on touch, where a tapped button, or one put in its place, stays hovered.
        _hover: { "@media (hover: hover)": { backgroundColor: "bg.sheet" } },
      },
    },
    {
      variant: "icon",
      size: "field",
      css: {
        width: "token(sizes.inputSm)",
        height: "token(sizes.inputSm)",
        flexShrink: 0,
      },
    },
    {
      variant: "text",
      size: "sm",
      css: {
        height: "token(spacing.3xl)",
        paddingInline: "md",
        textStyle: "bodySmall",
      },
    },
  ],
  defaultVariants: {
    variant: "text",
    emphasis: "secondary",
    size: "md",
    shape: "square",
  },
  // Variants are chosen at runtime, so emit every branch.
  staticCss: [{ variant: ["*"], emphasis: ["*"], size: ["*"], shape: ["*"] }],
});
