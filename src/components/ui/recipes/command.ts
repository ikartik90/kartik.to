import { defineRecipe } from "@pandacss/dev";

export const commandHeader = defineRecipe({
  className: "command-header",
  description: "The top row of the command palette and the confirm dialog, `divided` from what follows or not.",
  base: {
    display: "flex",
    alignItems: "center",
    gap: "md",
    height: "token(spacing.4xl)",
    paddingInline: "lg",
    flexShrink: 0,
    color: "ink.paragraph",
  },
  variants: {
    divided: {
      true: {
        borderBottomWidth: "token(borderWidths.divider)",
        borderBottomStyle: "solid",
        borderColor: "border.divider",
      },
      false: {},
    },
  },
  defaultVariants: { divided: true },
});

export const commandList = defineRecipe({
  className: "command-list",
  description: "The scrolling list of groups in the command palette.",
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "sm",
    paddingBlock: "md",
    overflowY: "auto",
    // cmdk focuses the list itself; the highlighted row, not a ring, shows where focus is.
    outline: "none",
  },
});

export const commandGroup = defineRecipe({
  className: "command-group",
  description: "A group of rows in the command palette.",
  base: {
    display: "flex",
    flexDirection: "column",
    paddingInline: "sm",
  },
});
