import { defineRecipe } from "@pandacss/dev";

export const toolbar = defineRecipe({
  className: "toolbar",
  description:
    "A horizontal rail of controls. `tone` sets its fill, `fit` whether it hugs its content or fills the row, `size` whether it stands alone (`md`) or is an input (`sm`).",
  base: {
    display: "flex",
    alignItems: "center",
  },
  variants: {
    tone: {
      surface: {
        backgroundColor: "bg.sheet",
        level: "1",
      },
      field: { backgroundColor: "bg.field.default" },
    },
    fit: {
      hug: {
        // Also beats the `article > *` width rule (@layer base).
        width: "max-content",
      },
      fill: { flex: "1 1 0", minWidth: 0 },
    },
    size: {
      md: {
        gap: "sm",
        height: "token(sizes.toolbar)",
        // 6px: the scale has no step between 4 and 8. In Newline's look, 2px with the edge each caller
        // draws: what the 28px items leave above and below.
        paddingInline: {
          base: "calc(token(spacing.sm) + token(spacing.xs))",
          _newline: "calc(token(spacing.xs) - token(borderWidths.divider))",
        },
        borderRadius: "toolbar",
      },
      sm: {
        gap: "none",
        height: "token(sizes.inputSm)",
        paddingInline: "none",
        borderRadius: "field",
        // Also zeroes the gap of a nested `OptionList` row. Not `:where()`, which would tie with
        // the option list's own rule.
        "& :is([role='toolbar'], [role='listbox'])": { gap: "none" },
        "& :is(button, [role='button'])": { borderRadius: 0 },
        // The rail's corner, whatever a caller makes it, down a nested `OptionList` to the outer corners of
        // its end segments (over the squared buttons above). Nothing is clipped to it: a clip would shave the
        // selected segment's border (`segmentedControl`).
        "& > :has(> :is([role='toolbar'], [role='listbox'])), & :is([role='toolbar'], [role='listbox'])": {
          borderRadius: "inherit",
        },
        "& :is([role='toolbar'], [role='listbox']) > :first-child": {
          borderStartStartRadius: "inherit",
          borderEndStartRadius: "inherit",
        },
        "& :is([role='toolbar'], [role='listbox']) > :last-child": {
          borderStartEndRadius: "inherit",
          borderEndEndRadius: "inherit",
        },
      },
    },
  },
  defaultVariants: { size: "md", tone: "surface", fit: "hug" },
  // Runtime variant values — force every branch to be emitted.
  staticCss: [{ size: ["*"], tone: ["*"], fit: ["*"] }],
});
