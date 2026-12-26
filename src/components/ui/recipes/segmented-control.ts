import { defineSlotRecipe } from "@pandacss/dev";

// Composes with `toolbar` and `optionList` in one layer, so it sets what neither does, as longhands
// (`flex` would collide with the option's own `flex-shrink: 0`), and overrides only the option's border and ring.
export const segmentedControl = defineSlotRecipe({
  className: "segmented-control",
  description: "Equal-width segments for a short choice, inside a toolbar.",
  slots: ["list", "option"],
  base: {
    // `alignSelf: stretch` too: the rail centres its children, so the segments need a real box.
    list: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      alignSelf: "stretch",
    },
    option: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      justifyContent: "center",
      // Stretch to the rail's 28px; the option's own padding would stand 2px proud of it.
      alignSelf: "stretch",
      position: "relative",

      // The segment's own edge, which its corner can't clip as it would a pseudo's. Always there, so
      // selecting moves nothing.
      borderWidth: "token(borderWidths.divider)",
      borderStyle: "solid",
      borderColor: "transparent",
      '&[aria-selected="true"], &[aria-pressed="true"]': {
        borderColor: "border.field.selected",
      },
      // In place of the option's.
      '&[aria-selected="true"]::after, &[aria-pressed="true"]::after': {
        content: "none",
      },
      // The seam: a hairline between two that are off, nothing where they differ (the fill divides
      // them), and between two that are on, the left one's edge alone.
      '&[aria-selected="false"] + [aria-selected="false"], &[aria-pressed="false"] + [aria-pressed="false"]':
        {
          borderInlineStartColor: "border.field.default",
          // Or its ends are mitred.
          borderBlockWidth: 0,
        },
      '&[aria-selected="true"] + [aria-selected="true"], &[aria-pressed="true"] + [aria-pressed="true"]':
        {
          borderInlineStartColor: "transparent",
        },
      // The ring is drawn inside the edge, so the two make up its width.
      "html[data-keyboard-focus] &:focus-visible": {
        borderWidth: "token(borderWidths.divider)",
        borderColor: "outline.focus",
        boxShadow:
          "inset 0 0 0 calc(1.5px - token(borderWidths.divider)) var(--colors-outline-focus)",
      },
    },
  },
  variants: {
    // Pairs with `toolbar`'s `fit`. `hug` squares each segment to the rail's height, for icons.
    fit: {
      fill: {},
      hug: {
        list: { flexGrow: 0, flexBasis: "auto" },
        option: {
          flexGrow: 0,
          flexBasis: "auto",
          width: "token(sizes.toolbarButton)",
        },
      },
    },
  },
  defaultVariants: { fit: "fill" },
});
