import { defineRecipe } from "@pandacss/dev";

export const tooltip = defineRecipe({
  className: "tooltip",
  description:
    "A tooltip that follows the pointer: a label, optionally with a divider and an icon; `tone: brand` tints it with the brand colour.",
  base: {
    position: "fixed",
    zIndex: 50,
    top: 0,
    left: 0,
    // Undo the UA's `[popover]` centring (`inset: 0`, `margin: auto`) for the box shown in a dialog.
    right: "auto",
    bottom: "auto",
    margin: "none",
    display: "flex",
    alignItems: "center",
    gap: "sm",
    height: "token(spacing.xxl)",
    paddingInline: "sm",
    paddingBlock: "none",
    overflow: "hidden",
    borderRadius: "sm",
    borderWidth: "token(borderWidths.divider)",
    borderStyle: "solid",
    borderColor: "border.divider",
    backgroundColor: "bg.sheet",
    color: "ink.paragraph",
    textStyle: "caption",
    whiteSpace: "nowrap",
    opacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    filter: "blur(1px)",
    transitionProperty: "opacity, filter, visibility",
    transitionDuration: "150ms",
    transitionTimingFunction: "ease-out",
    transitionBehavior: "allow-discrete",
    _starting: {
      opacity: 0,
      filter: "blur(1px)",
    },
    // The cursor trails the box by its offset, so `pointer-events: auto` never intercepts it.
    "&[data-visible]": {
      opacity: 1,
      visibility: "visible",
      pointerEvents: "auto",
      filter: "blur(0)",
    },
    // Touch fallback with no cursor to follow: bottom centre. In CSS, not inline, so `bottom`
    // tracks a phone's collapsing URL bar.
    "&[data-docked]": {
      top: "auto",
      left: "token(spacing.half)",
      bottom: "calc(50px + env(safe-area-inset-bottom, 0px))",
      translate: "-50% 0",
      maxWidth: "calc(100% - token(spacing.3xl))",
    },
    "&[data-docked][data-visible]": { pointerEvents: "none" },
    "& svg": {
      flexShrink: 0,
      width: "token(sizes.tooltipIcon)",
      height: "token(sizes.tooltipIcon)",
    },
    "& svg path[stroke]": { stroke: "currentColor" },
    "& svg path[fill]": { fill: "currentColor" },
  },
  variants: {
    tone: {
      brand: {
        backgroundColor: "bg.field.selected",
        color: "ink.field.selected",
        borderColor: "border.field.selected",
      },
    },
  },
  // `tone` arrives at runtime through rest props, so every value must be emitted.
  staticCss: [{ tone: ["*"] }],
});
