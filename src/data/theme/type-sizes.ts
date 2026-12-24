import type { FluidTypeSize, TypeViewports } from "../../utils/fluid-type";

export const TYPE_VIEWPORTS: TypeViewports = { mobile: 375, desktop: 1920 };

/** Size and line height in px at each viewport; `textStyles` runs each in a straight line between them. */
export const TYPE_SIZES = {
  title: {
    mobile: { size: 28, lineHeight: 40 },
    desktop: { size: 42, lineHeight: 52 },
  },
  subheadingLarge: {
    mobile: { size: 24, lineHeight: 32 },
    desktop: { size: 32, lineHeight: 44 },
  },
  subheading: {
    mobile: { size: 20, lineHeight: 28 },
    desktop: { size: 25, lineHeight: 38 },
  },
  quote: {
    mobile: { size: 18, lineHeight: 26 },
    desktop: { size: 22, lineHeight: 32 },
  },
  paragraph: {
    mobile: { size: 13, lineHeight: 24 },
    desktop: { size: 16, lineHeight: 28 },
  },
  bodyLarge: {
    mobile: { size: 13, lineHeight: 24 },
    desktop: { size: 16, lineHeight: 28 },
  },
  bodySmall: {
    mobile: { size: 12, lineHeight: 20 },
    desktop: { size: 14, lineHeight: 24 },
  },
  code: {
    mobile: { size: 12, lineHeight: 20 },
    desktop: { size: 14, lineHeight: 24 },
  },
  caption: {
    mobile: { size: 11, lineHeight: 20 },
    desktop: { size: 12, lineHeight: 24 },
  },
  sidenote: {
    mobile: { size: 10, lineHeight: 20 },
    desktop: { size: 12, lineHeight: 20 },
  },
  fineprint: {
    mobile: { size: 9, lineHeight: 16 },
    desktop: { size: 10, lineHeight: 16 },
  },
} satisfies Record<string, FluidTypeSize>;

/** The same styles in Newline's look: its sizes at desktop, this site's scaling below. */
export const NEWLINE_TYPE_SIZES = {
  title: {
    mobile: { size: 28, lineHeight: 36 },
    desktop: { size: 40, lineHeight: 48 },
  },
  subheadingLarge: {
    mobile: { size: 24, lineHeight: 32 },
    desktop: { size: 32, lineHeight: 40 },
  },
  subheading: {
    mobile: { size: 20, lineHeight: 28 },
    desktop: { size: 26, lineHeight: 36 },
  },
  quote: {
    mobile: { size: 18, lineHeight: 26 },
    desktop: { size: 24, lineHeight: 32 },
  },
  paragraph: {
    mobile: { size: 16, lineHeight: 24 },
    desktop: { size: 18, lineHeight: 28 },
  },
  bodyLarge: TYPE_SIZES.bodyLarge,
  bodySmall: TYPE_SIZES.bodySmall,
  code: {
    mobile: { size: 12, lineHeight: 20 },
    desktop: { size: 12, lineHeight: 20 },
  },
  caption: TYPE_SIZES.caption,
  sidenote: TYPE_SIZES.sidenote,
  fineprint: TYPE_SIZES.fineprint,
} satisfies Record<keyof typeof TYPE_SIZES, FluidTypeSize>;
