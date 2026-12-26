import { defineSlotRecipe } from "@pandacss/dev";

export const field = defineSlotRecipe({
  className: "field",
  description:
    "A form field: a label, a framed control with optional icons, and a hint, in three `size`s. Inside the frame, `thumbnail` is the square before a value, `separator` the hairline between parts, `gap` a cut between two that read as inputs of their own and `valueBox` a fixed-width readout. `labelFirst` puts a switch or checkbox after its label.",
  slots: [
    "root",
    "label",
    "frame",
    "control",
    "hint",
    "separator",
    "gap",
    "thumbnail",
    "valueBox",
  ],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      alignItems: "stretch",
      width: "token(spacing.full)",
      // Toggle archetype, detected by `:has`. The control sits on the label's first line, shifted by half
      // of (1lh − its own height); the size variant hands it the label's text style for `1lh`.
      "&:has([role='switch'], [role='checkbox'])": {
        display: "grid",
        gridTemplateColumns: "auto 1fr",
        alignItems: "start",
        rowGap: "xs",
        columnGap: "md",
        width: "fit-content",
        "& > [role='switch'], & > [role='checkbox']": {
          gridColumn: 1,
          gridRow: 1,
          cursor: "pointer",
          transform: "translateY(calc((1lh - 100%) / 2))",
          _disabled: { cursor: "not-allowed" },
        },
      },
    },
    label: {
      color: "ink.field.muted",
      width: "token(spacing.full)",
      wordBreak: "break-word",
      cursor: "default",
      transition: "color 150ms ease",
      // A union, since each archetype signals engagement differently: `:focus-visible` (text), plain `:focus`
      // (the slider's div, which misses :focus-visible after a click), `aria-expanded` (open triggers).
      "[data-field]:has([data-control]:focus-visible, [data-control][role='slider']:focus, [data-control][aria-expanded='true']) &":
        {
          color: "ink.field.focus",
        },
      "[data-field]:has([role='switch'], [role='checkbox']) &": {
        gridColumn: 2,
        gridRow: 1,
        width: "auto",
        color: "ink.field.default",
        cursor: "pointer",
      },
    },
    frame: {
      display: "flex",
      alignItems: "center",
      gap: "md",
      width: "token(spacing.full)",
      paddingInline: "md",
      borderRadius: "field",
      borderWidth: "token(borderWidths.divider)",
      borderStyle: "solid",
      overflow: "hidden",
      cursor: "text",
      // Grows for a textarea. Its `height: auto` lives in each size variant: a variant's layer beats
      // the base's regardless of specificity.
      "&:has(textarea)": {
        alignItems: "flex-start",
        paddingBlock: "sm",
      },
      backgroundColor: "bg.field.default",
      // Unseen at rest, its width kept so the focused edge moves nothing.
      borderColor: "transparent",
      // Cut right through, so whatever the field stands on shows: just before the closing `valueBox`.
      "&:has(> [data-field-gap])": {
        "--gap-start":
          "calc(token(sizes.fieldValue) + token(borderWidths.divider))",
        maskImage:
          "linear-gradient(to left, black var(--gap-start), transparent 0 calc(var(--gap-start) + token(spacing.xxs)), black 0)",
      },
      // The single colour source for the leading icon and the control (both `color: inherit`).
      color: "ink.field.default",
      transition:
        "background-color 150ms ease, border-color 150ms ease, color 150ms ease",
      "[data-field]:has([data-control]:focus-visible, [data-control][role='slider']:focus, [data-control][aria-expanded='true']) &":
        {
          backgroundColor: "bg.field.focus",
          borderColor: "border.field.focus",
          color: "ink.field.focus",
        },
      // On the shell and inset, so `overflow: hidden` can't clip it.
      "html[data-keyboard-focus] [data-field]:has([data-control]:focus-visible) &":
        {
          boxShadow:
            "inset 0 0 0 1.5px var(--colors-outline-focus)",
        },
      // `> svg` keeps this off icons inside the control.
      "& > svg": {
        flexShrink: 0,
        width: "token(spacing.xxl)",
        height: "token(spacing.xxl)",
        display: "block",
        pointerEvents: "none",
        transition: "color 150ms ease",
      },
      "& > svg path[stroke]": { stroke: "currentColor" },
      "& > svg path[fill]": { fill: "currentColor" },
    },
    control: {
      flex: "1 1 0",
      minWidth: 0,
      width: "token(spacing.full)",
      margin: "none",
      padding: "none",
      border: "none",
      background: "transparent",
      appearance: "none",
      color: "inherit",
      transition: "color 150ms ease",
      caretColor: "ink.field.focus",
      // `resize` off: the frame clips its overflow, so size the box with `rows`.
      "&:is(textarea)": {
        resize: "none",
        display: "block",
        overflowY: "auto",
      },
      "&::placeholder, &[data-placeholder]": {
        color: "ink.field.placeholder",
      },
      "[data-field]:has([data-control]:focus-visible, [data-control][role='slider']:focus, [data-control][aria-expanded='true']) &::placeholder, [data-field]:has([data-control]:focus-visible, [data-control][role='slider']:focus, [data-control][aria-expanded='true']) &[data-placeholder]":
        { color: "ink.field.placeholderFocus" },
      // The frame clips an input's own ring, so the frame carries it instead.
      "html[data-keyboard-focus] &:focus-visible": {
        boxShadow: "none",
      },
    },
    hint: {
      color: "ink.field.muted",
      width: "token(spacing.full)",
      wordBreak: "break-word",
      marginTop: "sm",
      "[data-field]:has([role='switch'], [role='checkbox']) &": {
        gridColumn: 2,
        gridRow: 2,
        width: "auto",
        marginTop: "none",
      },
    },
    separator: {
      alignSelf: "stretch",
      flexShrink: 0,
      width: "token(borderWidths.divider)",
      backgroundColor: "border.field.default",
      transition: "background-color 150ms ease",
      "[data-field]:has([data-control]:focus-visible, [data-control][role='slider']:focus) &":
        {
          backgroundColor: "border.field.focus",
        },
    },
    gap: {
      alignSelf: "stretch",
      flexShrink: 0,
      width: "token(spacing.xxs)",
    },
    thumbnail: {
      position: "relative",
      flexShrink: 0,
      width: "token(spacing.xl)",
      height: "token(spacing.xl)",
      borderRadius: "sm",
      overflow: "hidden",
      backgroundColor: "bg.field.default",
      boxShadow: "inset 0 0 0 token(borderWidths.divider) var(--colors-border-field-default)",
    },
    // Worn with `control`, which it must follow in the slot list to win the reset.
    valueBox: {
      flex: "0 0 auto",
      width: "token(sizes.fieldValue)",
      alignSelf: "stretch",
      textAlign: "right",
      fontVariantNumeric: "tabular-nums",
      "&:not(:first-child)": {
        marginInlineStart: "calc(token(spacing.md) * -1)",
        paddingInlineStart: "md",
      },
      "&:last-child": {
        marginInlineEnd: "calc(token(spacing.md) * -1)",
        paddingInlineEnd: "md",
      },
    },
  },
  // Label, value, hint and frame height move together; `sm` keeps the base's 8px padding and gap.
  variants: {
    size: {
      sm: {
        label: { textStyle: "sidenote" },
        control: { textStyle: "bodySmall" },
        hint: { textStyle: "fineprint" },
        frame: {
          height: "calc(token(spacing.xxl) + token(spacing.md))",
          // Here, not in the base: a variant's layer outranks it.
          "&:has(textarea)": { height: "auto" },
        },
        root: {
          "&:has([role='switch'], [role='checkbox'])": {
            columnGap: "sm",
            // The label's text style, so `1lh` on the control is the label's line box.
            "& > [role='switch'], & > [role='checkbox']": {
              textStyle: "sidenote",
            },
          },
        },
      },
      md: {
        label: { textStyle: "bodySmall" },
        control: { textStyle: "bodyLarge" },
        hint: { textStyle: "sidenote" },
        frame: {
          height: "token(spacing.4xl)",
          "&:has(textarea)": { height: "auto" },
        },
        root: {
          "&:has([role='switch'], [role='checkbox'])": {
            "& > [role='switch'], & > [role='checkbox']": {
              textStyle: "bodySmall",
            },
          },
        },
      },
      lg: {
        label: { textStyle: "bodyLarge" },
        control: { textStyle: "subheading" },
        hint: { textStyle: "bodySmall" },
        frame: {
          height: "calc(token(spacing.4xl) + token(spacing.md))",
          "&:has(textarea)": { height: "auto" },
        },
        root: {
          "&:has([role='switch'], [role='checkbox'])": {
            "& > [role='switch'], & > [role='checkbox']": {
              textStyle: "bodyLarge",
            },
          },
        },
      },
    },
    labelFirst: {
      true: {
        root: {
          "&:has([role='switch'], [role='checkbox'])": {
            gridTemplateColumns: "1fr auto",
            "& [role='switch'], & [role='checkbox']": {
              gridColumn: 2,
            },
          },
        },
        label: {
          "[data-field]:has([role='switch'], [role='checkbox']) &": {
            gridColumn: 1,
          },
        },
        hint: {
          "[data-field]:has([role='switch'], [role='checkbox']) &": {
            gridColumn: 1,
          },
        },
      },
    },
  },
  defaultVariants: { size: "md" },
  // Variants are chosen at runtime, so emit every branch.
  staticCss: [{ size: ["*"], labelFirst: ["*"] }],
});
