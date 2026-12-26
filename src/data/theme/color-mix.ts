/**
 * The space a translucent tint is mixed in: Newline's look is oklch throughout. The current one's greys are sRGB, and
 * so near neutral that an oklch mix drops their hue.
 */
export const MIX_SPACES = { current: "srgb", newline: "oklch" };

export const MIX_SPACE = "var(--mix-space)";

interface TransformArgs {
  utils: {
    colorMix: (value: string) => { invalid: boolean; value: string; color?: string };
  };
}

/** Panda's own reading of `color/50`, which mixes in sRGB, mixing in the look's space. */
const mixed = (value: string, { utils }: TransformArgs) => {
  const mix = utils.colorMix(value);
  return mix.invalid ? value : mix.value.replace("in srgb", `in ${MIX_SPACE}`);
};

/** The properties the site gives a `color/50`; another needs a line here (`token-usage.test.ts` holds this). */
export const COLOR_UTILITIES = {
  color: {
    className: "c",
    values: "colors",
    group: "Color" as const,
    transform: (value: string, args: TransformArgs) => ({ color: mixed(value, args) }),
  },
  backgroundColor: {
    className: "bg-c",
    shorthand: "bgColor",
    values: "colors",
    group: "Background" as const,
    transform: (value: string, args: TransformArgs) => ({ backgroundColor: mixed(value, args) }),
  },
  borderColor: {
    className: "bd-c",
    values: "colors",
    group: "Border" as const,
    transform: (value: string, args: TransformArgs) => ({ borderColor: mixed(value, args) }),
  },
};
