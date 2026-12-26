import { defineRecipe } from "@pandacss/dev";

export const menuItem = defineRecipe({
  className: "menu-item",
  description: "A row in a menu; `surface` rounds it to suit what holds it.",
  base: {
    display: "flex",
    alignItems: "center",
    width: "100%",
    gap: "md",
    height: "token(spacing.3xl)",
    paddingInline: "md",
    borderRadius: "row",
    cursor: "default",
    textStyle: "bodySmall",
    color: "ink.paragraph",
    // cmdk sets data-selected; the slash menu uses aria-selected.
    "&[data-selected='true'], &[aria-selected='true']": {
      backgroundColor: "bg.field.hover",
    },
  },
  variants: {
    surface: {
      popover: {},
      // The panel's corner less the list's inset.
      dialog: { borderRadius: "sm" },
    },
  },
  defaultVariants: { surface: "popover" },
});
