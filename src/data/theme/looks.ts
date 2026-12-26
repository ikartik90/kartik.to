/**
 * The two looks the site can wear over one set of system tokens: `current` (slate, pink and orange, Switzer) and
 * `newline` (Newline's greys, blue highlight and typefaces). `<html data-look="newline">` picks the second.
 */
export const LOOK_CONDITIONS = {
  newline: '[data-look="newline"] &',
};

/** A value for each look. */
export const byLook = (current: string, newline: string) => ({
  value: { base: current, _newline: newline },
});
