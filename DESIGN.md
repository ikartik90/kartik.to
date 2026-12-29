# Design system

The values live in `src/data/theme/`; this file explains how they fit together. The structure is Newline's.

| File                 | Holds                                             |
| -------------------- | ------------------------------------------------- |
| `tokens.ts`          | Palettes, sizes, spacing, radii, typefaces        |
| `semantic-tokens.ts` | Primitives and the system tokens built on them    |
| `looks.ts`           | The two looks: `current` and `newline`            |
| `levels.ts`          | What a surface steps up for whatever stands on it |
| `radius.ts`          | The corner each radius step is drawn with         |
| `text-styles.ts`     | Text styles, on the sizes in `type-sizes.ts`      |

## Colour

Three layers, each built only on the one before it:

1. **Palettes**: ten shades a hue, `50` lightest to `900` darkest. `slate`, `pink` and `orange` are this site's; `base` and `sky` are Newline's.
2. **Primitives**: `bg.0`–`4`, `ink.0`–`4`, `divider.0`–`2`, and a `highlight` in each. Looks change these.
3. **System tokens**: named for role, component, variant and state, as in `bg.field.pressed` or `ink.button.secondary.default`. Components use only these.

- **Newline's look is oklch throughout.** A new palette is written in oklch, and a translucent tint is `color/50` or `color-mix(in var(--mix-space), …)`, never a space written out: the current look's greys mix in sRGB.
- **Roles** are `bg` (what things stand on), `ink` (text and icons), `border` and `outline`.
- **States** are `default`, `hover`, `pressed`, `selected` (a picked option, a pressed toggle) and `focus` (a field the keys are in).
- `ink.title` is for titles, `ink.paragraph` for running prose, `ink.body` for other text.
- `bg.emphasis` and `ink.listMarker` may be gradients: lay them with `background`.

### Surfaces

The canvas is `bg.0` and a sheet (dialog, popover, toolbar, panel) is `bg.1`. What stands on a surface takes the next step up, so a sheet carries `level: "1"` beside its `backgroundColor: "bg.sheet"`, and a shell on it `level: "2"`. Never reassign the `--colors-bg-*` variables by hand.

## Looks

The site is light only: it has no dark theme, and `color-scheme` keeps a browser from making one.

`current` is slate greys, a pink highlight, Switzer and hairline dividers. `newline` is neutral greys, a blue highlight, Overused Grotesk with EB Garamond for prose, 1px dividers and larger corners. `<html data-look="newline">` picks the second, and is how every page is served; `?look=current` on a page's address opens it in the first.

## Type

`fonts.sans` is the interface and headings, `fonts.serif` an article's prose (`paragraph`, and a blockquote), `fonts.mono` code. In the current look the serif is Switzer too.

## Spacing, borders and layout

- In Newline's look the homepage runs to the window's edges, up to `homeShowcase`, which `globals.css` makes four `playgroundCard`s; the menu on every other page follows it.
- Padding, margin and gap take `spacing` tokens; corners take `radii`. A part with a corner of its own in each look has a token named for it (`button`, `field`, `popover`, `dialog`); anything else takes a step. In both looks a corner is a squircle where the browser draws `corner-shape`, its radius grown so it cuts as much as the token's circle would; elsewhere it is that circle. A radius computed by hand multiplies by `--corner-grow` and takes `--corner-shape`; clips and SVG use the token as it is. `full` stays round.
- A divider is `token(borderWidths.divider)` wide.
- An article is `sizes.articleShowcase` wide and its text `sizes.articleContent`.
- Every page opens with a `SiteHeading`. In the `newline` look it stands in one place on every page, and is the Menu button and the site's name on the homepage, a return button to it elsewhere. In the `current` look it is the Menu button and its ⌘K chip, at the page's own start edge.
