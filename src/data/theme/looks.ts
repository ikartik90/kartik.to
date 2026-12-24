/**
 * The two looks the site can wear over one set of system tokens: `current` (slate, pink and orange, Switzer) and
 * `newline` (Newline's greys, blue highlight and typefaces). `<html data-look="newline">` picks the second.
 */
export const LOOK_CONDITIONS = {
  newline: '[data-look="newline"] &',
  // Two attributes, so it outranks both `_dark` and `_newline`.
  newlineDark: '[data-look="newline"][data-theme="dark"] &',
};

type LightDark = readonly [light: string, dark: string];

/** A value for each look, in light and in dark. */
export const byLook = (current: LightDark, newline: LightDark) => ({
  value: {
    base: current[0],
    _dark: current[1],
    _newline: newline[0],
    _newlineDark: newline[1],
  },
});

/** A value for each look, the same in light and dark. */
export const byLookOnly = (current: string, newline: string) =>
  byLook([current, current], [newline, newline]);
