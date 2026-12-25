import { defineTokens } from "@pandacss/dev";

export const tokens = defineTokens({
  sizes: {
    articleContent: { value: "640px" },
    dialogXs: { value: "320px" },
    dialogSm: { value: "480px" },
    // The listing grid's tier pitch: two-up at 2×, three-up at 3× (floors, not widths).
    listingColumn: { value: "320px" },
    listingGrid3Up: { value: "calc(3 * {sizes.listingColumn})" },
    articleShowcase: { value: "960px" },
    // The homepage's showcase and listings, wider than an article's.
    homeShowcase: { value: "1200px" },
    // The carousel's slide height: a 16:10 slide spans the text column; a phone keeps the next one in view.
    carouselSlide: {
      value: "min(calc({sizes.articleContent} * 10 / 16), 50vw)",
    },
    // The small and large carousels, at 0.7 and 1.4 of it, the phone cap scaled alike.
    carouselSlideSmall: {
      value: "min(calc({sizes.articleContent} * 7 / 16), 35vw)",
    },
    carouselSlideLarge: {
      value: "min(calc({sizes.articleContent} * 14 / 16), 70vw)",
    },
    calchemyDemo: { value: "720px" },
    calchemyPlayground: { value: "960px" },
    librarySidebar: { value: "200px" },
    prototypeSidebar: { value: "400px" },
    commentAvatar: { value: "24px" },
    imagePreviewMax: { value: "280px" },
    // The narrowest a quote reads well at; the board's `auto-fill` tracks size against it.
    testimonialCard: { value: "280px" },
    testimonialCardWide: { value: "400px" },
    insertDialogHeight: { value: "480px" },
    dialogFooter: { value: "44px" },
    quoteMark: { value: "52px" },
    tooltipIcon: { value: "14px" },
    listMarker: { value: "24px" },
    // Also the weekday header cell and the month chevrons, so the grid keeps one pitch.
    calendarDay: { value: "24px" },
    calendarNavZone: { value: "72px" },
    // One month column (208px), written from its parts so it tracks `calendarDay`.
    calendarPeriod: {
      value:
        "calc(7 * {sizes.calendarDay} + 6 * {spacing.sm} + 2 * {spacing.md})",
    },
    // Matches the calendar's 208px pitch, so select and date popovers read as siblings.
    optionListWidth: { value: "208px" },
    dateField: { value: "140px" },
    fieldValue: { value: "60px" },
    // 24px line + 2×4 inset.
    optionRow: { value: "32px" },
    // The small list: the row is the 14/24 line box; the search strip adds a 2px inset.
    optionRowSm: { value: "calc({sizes.optionRow} - 2 * {spacing.sm})" },
    optionSearchSm: {
      value: "calc({sizes.optionRowSm} + 2 * {spacing.xs})",
    },
    listBullet: { value: "8px" },
    listBulletGlyph: { value: "20px" },
    toolbarButton: { value: "28px" },
    sidenoteWidth: { value: "320px" },
    sidenoteOffset: { value: "100px" },
    // Stacked fallback: content-column width minus this inset.
    sidenoteStackedInset: { value: "80px" },
    sidenoteMinWidth: { value: "320px" },
    sidenoteMaxWidth: { value: "480px" },
    // Properties-panel row: label ∣ field ∣ action; the panel width is derived from it.
    propertyRowLabel: { value: "80px" },
    propertyRowField: { value: "212px" },
    // The row's action column, sized to the toolbar chip it holds open.
    propertyRowAction: { value: "{sizes.toolbarButton}" },
    // The row plus the panel's inset on both sides (12 + 80 + 8 + 212 + 8 + 28 + 12).
    propertiesPanelWidth: {
      value:
        "calc({sizes.propertyRowLabel} + {sizes.propertyRowField} + {sizes.propertyRowAction} + 2 * {spacing.md} + 2 * {spacing.lg})",
    },
  },

  colors: {
    // Palettes: ten shades a hue, 50 lightest to 900 darkest. Components never use one; `semantic-tokens.ts` builds the
    // primitives on them.
    // Newline's grey, hue 0.
    base: {
      50: { value: "oklch(95% 0.001 0)" },
      100: { value: "oklch(90.59% 0.001 0)" },
      200: { value: "oklch(81.76% 0.001 0)" },
      300: { value: "oklch(72.94% 0.001 0)" },
      400: { value: "oklch(64.12% 0.001 0)" },
      500: { value: "oklch(55.29% 0.001 0)" },
      600: { value: "oklch(46.47% 0.001 0)" },
      700: { value: "oklch(37.65% 0.001 0)" },
      800: { value: "oklch(28.82% 0.001 0)" },
      900: { value: "oklch(20% 0.001 0)" },
    },
    // Newline's highlight, hue 264, chroma peaking at 400.
    sky: {
      50: { value: "oklch(95% 0.04 264)" },
      100: { value: "oklch(90.59% 0.07 264)" },
      200: { value: "oklch(81.76% 0.13 264)" },
      300: { value: "oklch(72.94% 0.19 264)" },
      400: { value: "oklch(64.12% 0.25 264)" },
      500: { value: "oklch(55.29% 0.208 264)" },
      600: { value: "oklch(46.47% 0.166 264)" },
      700: { value: "oklch(37.65% 0.124 264)" },
      800: { value: "oklch(28.82% 0.082 264)" },
      900: { value: "oklch(20% 0.04 264)" },
    },
    // This site's blue-grey.
    slate: {
      50: { value: "#EEF2F6" },
      100: { value: "#D8DDE3" },
      200: { value: "#C8CFD6" },
      300: { value: "#B8BFC8" },
      400: { value: "#A9BFD6" },
      500: { value: "#576675" },
      600: { value: "#434D57" },
      700: { value: "#3B444C" },
      800: { value: "#2E3338" },
      900: { value: "#1F2123" },
    },
    // 400 is the brand pink; 100 is it at 15% over slate 50.
    pink: {
      50: { value: "oklch(95% 0.02 359.4)" },
      100: { value: "#F1D9E8" },
      200: { value: "oklch(81.76% 0.1204 359.4)" },
      300: { value: "oklch(72.94% 0.1706 359.4)" },
      400: { value: "#FF4D97" },
      500: { value: "oklch(55.29% 0.1806 359.4)" },
      600: { value: "oklch(46.47% 0.1405 359.4)" },
      700: { value: "oklch(37.65% 0.1003 359.4)" },
      800: { value: "oklch(28.82% 0.0602 359.4)" },
      900: { value: "oklch(20% 0.02 359.4)" },
    },
    // 200 is the brand orange; 800 is it at 15% over slate 900.
    orange: {
      50: { value: "oklch(95% 0.02 55.5)" },
      100: { value: "oklch(90.59% 0.0725 55.5)" },
      200: { value: "#FFAB6F" },
      300: { value: "oklch(72.94% 0.1099 55.5)" },
      400: { value: "oklch(64.12% 0.0949 55.5)" },
      500: { value: "oklch(55.29% 0.0799 55.5)" },
      600: { value: "oklch(46.47% 0.065 55.5)" },
      700: { value: "oklch(37.65% 0.05 55.5)" },
      800: { value: "#41362E" },
      900: { value: "oklch(20% 0.02 55.5)" },
    },

    // Illustration colours for `weatherGraphic` only, kept apart so retuning interface tokens never shifts them.
    weather: {
      sunPink: { value: "#FF4D97" },
      sunOrange: { value: "#FFAB6F" },
      moonCore: { value: "#F5E7A3" },
      moonRim: { value: "#A7A6F2" },
      moonGlow: { value: "#F4E59A" },
      cloudLight: { value: "#F3F5F7" },
      cloudMid: { value: "#D4DAE2" },
      cloudDeep: { value: "#A3BDE0" },
      cloudShade: { value: "#4C78B3" },
      dropLight: { value: "#D2ECF9" },
      dropDeep: { value: "#38B9FA" },
      flakeDeep: { value: "#B8E4F9" },
      boltCore: { value: "#F5E7A3" },
      boltEdge: { value: "#F0CE21" },
      boltGlow: { value: "#FAEB9E" },
    },

    // Illustration colours: the published Cosmic Track preset's palette, beside `pink.400` and `orange.200`.
    cosmic: {
      cyan: { value: "#4DE1FF" },
      yellow: { value: "#FFEE4D" },
      green: { value: "#77FF70" },
      violet: { value: "#8570FF" },
    },
  },

  fonts: {
    switzer: {
      value: "var(--font-switzer), Helvetica, sans-serif",
    },
    overusedGrotesk: {
      value: "var(--font-overused-grotesk), Helvetica, sans-serif",
    },
    ebGaramond: {
      value: "var(--font-eb-garamond), Georgia, serif",
    },
    mono: {
      value: "var(--font-jetbrains-mono), ui-monospace, monospace",
    },
  },

  fontWeights: {
    base: { value: "400" },
    medium: { value: "500" },
    bold: { value: "550" },
  },

  spacing: {
    none: { value: "0px" },
    "3xs": { value: "0.5px" },
    xxs: { value: "1px" },
    xs: { value: "2px" },
    sm: { value: "4px" },
    md: { value: "8px" },
    lg: { value: "12px" },
    xl: { value: "16px" },
    xxl: { value: "20px" },
    "3xl": { value: "32px" },
    "4xl": { value: "40px" },
    "5xl": { value: "80px" },
    half: { value: "50%" },
    full: { value: "100%" },
  },

  // Mirrors spacing, for concentric radius compliance.
  radii: {
    xs: { value: "{spacing.xs}" },
    sm: { value: "{spacing.sm}" },
    md: { value: "{spacing.md}" },
    lg: { value: "{spacing.lg}" },
    xl: { value: "{spacing.xl}" },
    xxl: { value: "{spacing.xxl}" },
    "3xl": { value: "28px" },
    // Pill: `spacing.half` (50%) draws an ellipse on an oblong box.
    full: { value: "9999px" },
  },
});
