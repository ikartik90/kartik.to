/**
 * A surface at level n stands what is on it (a button, a field, a hovered row, a divider) on surface n + 1: a sheet is
 * level 1, a shell on it level 2. It reassigns the variables the utilities read, so anything inside picks the step up.
 */
const levelVars = (level: number) => {
  const rest = `var(--colors-bg-${level + 1})`;
  const pressed = `var(--colors-bg-${level + 2})`;
  return {
    "--colors-bg-button-secondary-default": rest,
    "--colors-bg-button-secondary-hover": pressed,
    "--colors-bg-field-default": rest,
    "--colors-bg-field-hover": rest,
    "--colors-bg-field-pressed": pressed,
    "--colors-bg-shell-default": rest,
    "--colors-border-divider": `var(--colors-divider-${level})`,
  };
};

export const LEVELS = { "1": levelVars(1), "2": levelVars(2) };
