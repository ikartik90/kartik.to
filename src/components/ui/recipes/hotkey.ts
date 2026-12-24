import { defineRecipe } from "@pandacss/dev";

export const hotkey = defineRecipe({
  className: "hotkey",
  description:
    "A keyboard shortcut drawn as a key, filled for a page or menu `surface`.",
  base: {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    height: "token(spacing.xxl)",
    paddingInline: "sm",
    borderRadius: "sm",
    borderWidth: "token(borderWidths.divider)",
    borderStyle: "solid",
    borderColor: "border.divider",
    color: "ink.paragraph",
    // Overrides the UA's monospace default on <kbd>.
    textStyle: "caption",
    whiteSpace: "nowrap",
  },
  variants: {
    surface: {
      page: {
        backgroundColor: "bg.sheet",
      },
      menu: { backgroundColor: "bg.field.hover" },
    },
  },
  defaultVariants: { surface: "page" },
});
