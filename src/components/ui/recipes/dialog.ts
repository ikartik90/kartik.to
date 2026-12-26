import { defineRecipe } from "@pandacss/dev";

export const dialogPanel = defineRecipe({
  className: "dialog-panel",
  description: "A dialog's panel, in three `size`s, `bordered` or not.",
  base: {
    backgroundColor: "bg.sheet",
    level: "1",
    // Owns the glyph hue: the dialog's icon buttons are `color: inherit`.
    color: "ink.paragraph",
    borderRadius: "dialog",
    overflow: "hidden",
    alignItems: "stretch",
    justifyContent: "flex-start",
    padding: "none",
  },
  variants: {
    size: {
      xs: {
        width:
          "min(token(sizes.dialogXs), calc(100vw - token(spacing.xl) * 2))",
      },
      sm: {
        width:
          "min(token(sizes.dialogSm), calc(100vw - token(spacing.xl) * 2))",
      },
      md: {
        width:
          "min(token(sizes.articleContent), calc(100vw - token(spacing.xl) * 2))",
        height: "token(sizes.insertDialogHeight)",
      },
    },
    bordered: {
      true: {
        borderWidth: "token(borderWidths.divider)",
        borderStyle: "solid",
        borderColor: "border.divider",
      },
      false: {},
    },
  },
  defaultVariants: {
    size: "sm",
    bordered: true,
  },
});

export const dialogHeader = defineRecipe({
  className: "dialog-header",
  description: "A dialog's title row, with a divider under it.",
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: "token(spacing.4xl)",
    paddingInline: "md",
    borderBottomWidth: "token(borderWidths.divider)",
    borderBottomStyle: "solid",
    borderColor: "border.divider",
    flexShrink: 0,
  },
});

export const dialogTitle = defineRecipe({
  className: "dialog-title",
  description: "A dialog's title text.",
  base: {
    margin: "none",
    padding: "none",
    textStyle: "bodySmall",
    color: "ink.paragraph",
    fontWeight: "inherit",
    textWrap: "balance",
  },
});

export const dialogFooter = defineRecipe({
  className: "dialog-footer",
  description: "A dialog's row of actions, with a divider above it.",
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: "token(sizes.dialogFooter)",
    paddingInline: "md",
    borderTopWidth: "token(borderWidths.divider)",
    borderTopStyle: "solid",
    borderColor: "border.divider",
    flexShrink: 0,
    marginTop: "auto",
  },
});
