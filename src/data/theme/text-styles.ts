import { defineTextStyles } from "@pandacss/dev";
import {
  fluidFontSize,
  fluidLineHeight,
  type FluidTypeSize,
} from "../../utils/fluid-type";
import { tokens } from "./tokens";
import { NEWLINE_TYPE_SIZES, TYPE_SIZES, TYPE_VIEWPORTS } from "./type-sizes";

// Line heights between the two viewports round to the grid's smallest step.
const grid = parseFloat(tokens.spacing.sm.value);

const fontSize = (size: FluidTypeSize) => fluidFontSize(size, TYPE_VIEWPORTS);
const lineHeight = (size: FluidTypeSize) =>
  fluidLineHeight(size, TYPE_VIEWPORTS, grid);

/** `tracking` is the current look's; Newline sets every style with none. */
const style = (
  name: keyof typeof TYPE_SIZES,
  {
    font = "sans",
    tracking,
  }: { font?: "sans" | "serif"; tracking?: string } = {},
) => ({
  value: {
    fontFamily: `{fonts.${font}}`,
    fontWeight: "{fontWeights.base}",
    fontSize: {
      base: fontSize(TYPE_SIZES[name]),
      _newline: fontSize(NEWLINE_TYPE_SIZES[name]),
    },
    lineHeight: {
      base: lineHeight(TYPE_SIZES[name]),
      _newline: lineHeight(NEWLINE_TYPE_SIZES[name]),
    },
    ...(tracking && { letterSpacing: { base: tracking, _newline: "0" } }),
  },
});

// `--font-code` where the page preloads it (code-font.ts).
const CODE_FONT = "var(--font-code, {fonts.mono})";

export const textStyles = defineTextStyles({
  title: style("title", { tracking: "-1.5%" }),
  subheadingLarge: style("subheadingLarge"),
  subheading: style("subheading"),
  // An article's paragraphs and list items, in the serif.
  paragraph: style("paragraph", { font: "serif" }),
  bodyLarge: style("bodyLarge"),
  quote: style("quote", { tracking: "-1%" }),
  caption: style("caption", { tracking: "0.5%" }),
  sidenote: style("sidenote", { tracking: "0.5%" }),
  bodySmall: style("bodySmall"),
  fineprint: style("fineprint", { tracking: "0.5%" }),
  inlineCode: {
    value: {
      fontFamily: CODE_FONT,
      fontSize: "0.875em",
    },
  },
  code: {
    value: {
      fontFamily: CODE_FONT,
      fontSize: {
        base: fontSize(TYPE_SIZES.code),
        _newline: fontSize(NEWLINE_TYPE_SIZES.code),
      },
      lineHeight: {
        base: lineHeight(TYPE_SIZES.code),
        _newline: lineHeight(NEWLINE_TYPE_SIZES.code),
      },
    },
  },
});
