import Image from "next/image";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { css, cva, cx } from "../../../../styled-system/css";
import { UpcBarcode } from "./barcodes";
import { CLOCK, type Product } from "./data";
import HandleIcon from "./icons/handle.svg";
import InfoIcon from "./icons/info.svg";
import NavBarArt from "./icons/nav-bar.svg";
import StatusIcons from "./icons/status-icons.svg";
import UnitsEditIcon from "./icons/units-edit.svg";
import darkMode from "./images/dark-mode.png";
import deepWater from "./images/deep-water.png";
import phantom from "./images/phantom.png";

const IMAGES = { phantom, deepWater, darkMode };

export const iconStyle = css({ flexShrink: 0, display: "block" });

export const text = cva({
  base: { lineHeight: "16px", fontSize: "12px", fontWeight: 500, color: "var(--gs-ink-muted)" },
  variants: {
    size: {
      sm: {},
      md: { fontSize: "16px", lineHeight: "20px" },
      lg: { fontSize: "20px", lineHeight: "24px", fontWeight: 700 },
      xl: { fontSize: "26px", lineHeight: "32px", fontWeight: 700 },
    },
    weight: { medium: { fontWeight: 500 }, semibold: { fontWeight: 600 }, bold: { fontWeight: 700 } },
    tone: {
      muted: {},
      soft: { color: "var(--gs-ink-soft)" },
      strong: { color: "var(--gs-ink-strong)" },
      ink: { color: "var(--gs-ink)" },
      green: { color: "var(--gs-green)" },
      red: { color: "var(--gs-red)" },
      yellow: { color: "var(--gs-yellow)" },
    },
    numeric: { true: { fontVariantNumeric: "lining-nums tabular-nums" } },
    truncate: { true: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 } },
  },
});

/** Merge extras with `css(rowRaw, {...})`, not `cx(row, ...)`, so the extras win. */
export const rowRaw = css.raw({ display: "flex", alignItems: "center", gap: "4px", minWidth: 0 });
export const row = css(rowRaw);

/** 28px chips and 32px pills share one look, set by `tone`. */
export const chip = cva({
  base: {
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
    height: "28px",
    paddingInline: "8px",
    borderRadius: "14px",
    fontSize: "12px",
    lineHeight: "16px",
    fontWeight: 500,
    whiteSpace: "nowrap",
    textAlign: "center",
    border: "1px solid transparent",
    _focusVisible: { outline: "2px solid var(--gs-ink-soft)", outlineOffset: "2px" },
  },
  variants: {
    size: { sm: {}, md: { height: "32px", borderRadius: "16px" } },
    tone: {
      light: { backgroundColor: "var(--gs-light-strong)", color: "var(--gs-bar)" },
      action: { backgroundColor: "var(--gs-light)", color: "var(--gs-on-light)", fontWeight: 700 },
      dark: { backgroundColor: "var(--gs-chip)", borderColor: "var(--gs-border-inner)", color: "var(--gs-ink-soft)" },
      bar: { backgroundColor: "var(--gs-bar)", borderColor: "var(--gs-border)", color: "var(--gs-ink-soft)", fontWeight: 600 },
      yellow: { backgroundColor: "var(--gs-yellow)", color: "var(--gs-chip)" },
      red: { backgroundColor: "var(--gs-red-wash)", color: "var(--gs-red)" },
      green: { backgroundColor: "var(--gs-green-wash)", color: "var(--gs-green)", fontWeight: 700 },
    },
    icon: { true: { paddingInlineStart: "4px" } },
  },
  defaultVariants: { size: "sm", tone: "dark" },
});

export const roundButton = cva({
  base: {
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    width: "32px",
    height: "32px",
    borderRadius: "16px",
    border: "1px solid",
    _focusVisible: { outline: "2px solid var(--gs-ink-soft)", outlineOffset: "2px" },
  },
  variants: {
    tone: {
      bar: { backgroundColor: "var(--gs-bar)", borderColor: "var(--gs-border)" },
      chip: { backgroundColor: "var(--gs-chip)", borderColor: "var(--gs-border-inner)" },
      card: { backgroundColor: "var(--gs-card)", borderColor: "var(--gs-border)" },
    },
    size: { sm: { width: "28px", height: "28px", borderRadius: "14px" }, md: {} },
    edge: {
      green: { backgroundColor: "var(--gs-bar)", borderColor: "var(--gs-green-wash)" },
      red: { backgroundColor: "var(--gs-bar)", borderColor: "var(--gs-red-wash)" },
      wash: { backgroundColor: "var(--gs-red-wash)", borderColor: "transparent" },
      solidRed: { backgroundColor: "var(--gs-red)", borderColor: "var(--gs-red)" },
    },
  },
  defaultVariants: { tone: "bar", size: "md" },
});

export function Button({ className, type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cx(css({ cursor: "pointer" }), className)} {...rest} />;
}

export function StatusBar() {
  return (
    <div
      className={css({
        display: "flex",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "space-between",
        height: "24px",
        paddingInline: "12px",
        backgroundColor: "var(--gs-bar)",
        fontFamily: "var(--gs-android)",
        fontSize: "12px",
        fontWeight: 500,
        color: "var(--gs-ink-muted)",
      })}
    >
      <span>{CLOCK}</span>
      <StatusIcons aria-hidden className={iconStyle} />
    </div>
  );
}

export function NavBar() {
  return <NavBarArt aria-hidden className={iconStyle} />;
}

export function Badge({ count }: { count: number }) {
  return (
    <span
      className={css({
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "14px",
        height: "14px",
        marginInline: "1px",
        borderRadius: "7px",
        backgroundColor: "var(--gs-red)",
        color: "var(--gs-bar)",
        fontSize: count > 9 ? "9px" : "12px",
        fontWeight: 500,
        lineHeight: 1,
        fontVariantNumeric: "lining-nums tabular-nums",
      })}
    >
      {count}
    </span>
  );
}

const RINGS = {
  md: { size: 32, radius: 10, stroke: 5, track: "var(--gs-ring-track)" },
  sm: { size: 20, radius: 7, stroke: 4, track: "var(--gs-ring-track-small)" },
};

export function ProgressRing({ value, total, size = "md" }: { value: number; total: number; size?: "md" | "sm" }) {
  const ring = RINGS[size];
  const length = 2 * Math.PI * ring.radius;
  const share = total ? Math.min(value / total, 1) : 0;
  const centre = ring.size / 2;
  return (
    <svg width={ring.size} height={ring.size} aria-hidden className={iconStyle}>
      <circle cx={centre} cy={centre} r={ring.radius} fill="none" stroke={ring.track} strokeWidth={ring.stroke} />
      {share > 0 && (
        <circle
          cx={centre}
          cy={centre}
          r={ring.radius}
          fill="none"
          stroke={share === 1 && size === "sm" ? "var(--gs-green)" : "var(--gs-yellow)"}
          strokeWidth={ring.stroke}
          strokeDasharray={`${share * length} ${length}`}
          transform={`rotate(-90 ${centre} ${centre})`}
        />
      )}
    </svg>
  );
}

export function Swatch({ colour, size = 16 }: { colour: string; size?: 14 | 16 }) {
  return (
    <span
      aria-hidden
      className={css({ flexShrink: 0, borderRadius: "50%", border: "1px solid var(--gs-border-inner)" })}
      style={{ width: size, height: size, backgroundColor: colour }}
    />
  );
}

export function ProductImage({ product, sizes }: { product: Product; sizes: string }) {
  return (
    <Image
      src={IMAGES[product.image]}
      alt=""
      width={1000}
      height={1000}
      sizes={sizes}
      className={css({ width: "100%", height: "100%", objectFit: "contain", minHeight: 0 })}
    />
  );
}

export const upcLine = (product: Product) => `${product.upc} • ${product.brand}`;

const dividerStyle = cva({
  base: { flexShrink: 0, width: "100%", height: "1px", backgroundColor: "var(--gs-border)" },
  variants: { tone: { outer: {}, inner: { backgroundColor: "var(--gs-border-inner)" } } },
});

export const Divider = ({ tone = "outer" }: { tone?: "outer" | "inner" }) => (
  <div aria-hidden className={dividerStyle({ tone })} />
);

export const VerticalDivider = () => (
  <span aria-hidden className={css({ flexShrink: 0, width: "1px", height: "16px", backgroundColor: "var(--gs-border-inner)" })} />
);

export const cardStyle = css({
  display: "flex",
  flexDirection: "column",
  width: "100%",
  backgroundColor: "var(--gs-card)",
  border: "1px solid var(--gs-border)",
  borderRadius: "20px",
  overflow: "hidden",
});

/** The item's UPC line, name, size and colour beside a 64px photo; `inline` runs size and colour together. */
export function ItemSummary({ product, inline = false }: { product: Product; inline?: boolean }) {
  return (
    <div
      className={css({
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) 64px",
        gridTemplateRows: "16px 16px 16px",
        gap: "8px",
        width: "100%",
      })}
    >
      <p className={cx(text(), css({ gridColumn: "span 2" }))}>{upcLine(product)}</p>
      <div
        className={css({
          gridRow: "span 3",
          display: "flex",
          // A fixed height, not `aspect-ratio`: WebKit resolves the photo's 100% height against the padded box and grows it.
          height: "64px",
          padding: "8px",
          borderRadius: "8px",
          backgroundColor: "var(--gs-photo)",
        })}
      >
        <ProductImage product={product} sizes="48px" />
      </div>
      <p className={cx(text({ weight: "semibold", tone: "strong", truncate: true }), css({ gridColumn: "span 2" }))}>
        {product.name}
      </p>
      {inline ? (
        <p className={css(rowRaw, { gridColumn: "span 2" })}>
          <span className={text()}>Size</span>
          <span className={text({ weight: "semibold", tone: "ink" })}>{product.size}</span>
          <VerticalDivider />
          <Swatch colour={product.swatch} />
          <span className={text({ truncate: true })}>{product.colour}</span>
        </p>
      ) : (
        <>
          <p className={row}>
            <span className={text()}>Size</span>
            <span className={text({ weight: "semibold", tone: "ink" })}>{product.size}</span>
          </p>
          <p className={row}>
            <Swatch colour={product.swatch} />
            <span className={text({ truncate: true })}>{product.colour}</span>
          </p>
        </>
      )}
    </div>
  );
}

const specsRow = css({ width: "100%", padding: "8px 12px" });

/** The item's barcode beside its photo, then its name, size and colourway; `children` add a last row. */
export function Specs({ product, children }: { product: Product; children?: ReactNode }) {
  return (
    <div className={cardStyle}>
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "12px 12px 8px",
          backgroundColor: "var(--gs-label)",
        })}
      >
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: "80px", height: "148px" })}>
          <div className={css({ flexShrink: 0, rotate: "90deg" })}>
            <UpcBarcode code={product.upc} />
          </div>
        </div>
        <div className={css({ display: "flex", flex: "1 0 0", minWidth: 0, height: "148px" })}>
          <ProductImage product={product} sizes="200px" />
        </div>
      </div>
      <Divider tone="inner" />
      <p className={cx(text({ size: "md", weight: "bold", tone: "strong", truncate: true }), specsRow)}>{product.name}</p>
      <Divider tone="inner" />
      <div
        className={cx(
          specsRow,
          css({
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2.5fr)",
            columnGap: "8px",
            rowGap: "4px",
          }),
        )}
      >
        <p
          className={css(text.raw({ weight: "bold", tone: "ink" }), {
            gridRow: "span 2",
            alignSelf: "start",
            fontSize: "32px",
            lineHeight: "36px",
            borderInlineEnd: "1px solid var(--gs-border-inner)",
          })}
        >
          {product.size}
        </p>
        <p className={row}>
          <Swatch colour={product.swatch} size={14} />
          <span className={text({ truncate: true })}>{product.colourway}</span>
        </p>
        <p className={cx(text(), css({ paddingInlineStart: "18px" }))}>{product.style}</p>
      </div>
      {children && (
        <>
          <Divider tone="inner" />
          <div className={cx(specsRow, css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }))}>
            {children}
          </div>
        </>
      )}
    </div>
  );
}

export function HoldingNote() {
  return (
    <p className={css(rowRaw, { alignItems: "flex-start", width: "100%" })}>
      <InfoIcon aria-hidden className={iconStyle} />
      <span className={cx(text(), css({ paddingBlock: "2px" }))}>
        Put away units marked damage or overage on holding shelf{" "}
        <span className={css({ fontVariantNumeric: "lining-nums tabular-nums" })}>Z-000-Z for review</span>
      </span>
    </p>
  );
}

const units = (n: number) => `${n} ${n === 1 ? "unit" : "units"}`;

export function UnitsCount({ count }: { count: number }) {
  return (
    <span className={row}>
      <span className={text({ weight: "semibold", tone: "ink", numeric: true })}>{count}</span>
      <span className={text()}>{count === 1 ? "unit" : "units"}</span>
    </span>
  );
}

/** "2 units ✎": opens the sheet that edits them. */
export function UnitsChip({ count, onClick, label }: { count: number; onClick: () => void; label: string }) {
  return (
    <Button
      aria-label={`${label}: ${units(count)}`}
      onClick={onClick}
      disabled={count === 0}
      className={css(chip.raw({ tone: "dark" }), { width: "88px", justifyContent: "space-between", _disabled: { cursor: "default" } })}
    >
      <UnitsCount count={count} />
      <UnitsEditIcon aria-hidden className={iconStyle} />
    </Button>
  );
}

export function SheetHandle({ onClose }: { onClose: () => void }) {
  return (
    <Button
      aria-label="Close sheet"
      onClick={onClose}
      className={css({
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "20px",
        flexShrink: 0,
        touchAction: "none",
        "[data-covered] &": { visibility: "hidden" },
      })}
    >
      <HandleIcon aria-hidden className={iconStyle} />
    </Button>
  );
}

/** The frosted bar of actions floating at the foot of a sheet. */
export function FloatingBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        css({
          position: "absolute",
          bottom: "16px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          height: "48px",
          paddingInline: "8px",
          borderRadius: "24px",
          backgroundColor: "var(--gs-glass)",
          backdropFilter: "blur(5px)",
          whiteSpace: "nowrap",
        }),
        className,
      )}
    >
      {children}
    </div>
  );
}
