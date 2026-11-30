import { css, cx } from "../../../../styled-system/css";
import { code128, upcA } from "./barcode";

/** Each run of dark modules as [first module, width in modules]. */
function runs(modules: string): [number, number][] {
  const found: [number, number][] = [];
  for (let i = 0; i < modules.length; i++) {
    if (modules[i] !== "1") continue;
    let end = i;
    while (modules[end + 1] === "1") end++;
    found.push([i, end - i + 1]);
    i = end;
  }
  return found;
}

const laserStyle = css({ filter: "drop-shadow(0 0 2px var(--gs-laser-glow))" });

const digitStyle = css({ fontFamily: "var(--gs-mono)", fontWeight: 500, fontVariantNumeric: "lining-nums tabular-nums" });

// UPC-A at the Figma's scale: a 1.391px module from x 7.95, guard bars running into the digit line.
const UPC = { module: 1.391, x: 7.95, tall: 69.866, short: 63.578, width: 148, height: 80 };

export function UpcBarcode({ code, laser = false }: { code: string; laser?: boolean }) {
  const { modules, tall } = upcA(code);
  const groups = [
    { text: code[0], x: 0, y: 58.72 },
    { text: code.slice(1, 6), x: 26.53, y: 65.03 },
    { text: code.slice(6, 11), x: 82.39, y: 65.03 },
    { text: code[11], x: 141.05, y: 58.72 },
  ];
  return (
    <svg
      width={UPC.width}
      height={UPC.height}
      viewBox={`0 0 ${UPC.width} ${UPC.height}`}
      role="img"
      aria-label={code}
      shapeRendering="crispEdges"
    >
      {runs(modules).map(([start, width]) => (
        <rect
          key={start}
          x={UPC.x + start * UPC.module}
          width={width * UPC.module}
          height={tall[start] ? UPC.tall : UPC.short}
          fill="var(--gs-bars)"
        />
      ))}
      {groups.map(({ text, x, y }) => (
        <text
          key={x}
          x={x}
          y={y + 11}
          fontSize={11.245}
          letterSpacing={text.length > 1 ? 1.237 : 0}
          fill="var(--gs-bars)"
          className={digitStyle}
        >
          {text}
        </text>
      ))}
      {laser && <rect x={4} y={34} width={140} height={1} rx={0.5} fill="var(--gs-red)" className={laserStyle} />}
    </svg>
  );
}

const SHELF = { width: 140, height: 60 };

export function ShelfBars({ code, laser = false }: { code: string; laser?: boolean }) {
  const modules = code128(code);
  const unit = SHELF.width / modules.length;
  return (
    <svg
      width={SHELF.width}
      height={SHELF.height}
      viewBox={`0 0 ${SHELF.width} ${SHELF.height}`}
      aria-hidden
      shapeRendering="crispEdges"
    >
      {runs(modules).map(([start, width]) => (
        <rect key={start} x={start * unit} width={width * unit} height={SHELF.height} fill="var(--gs-bars)" />
      ))}
      {laser && <rect y={29} width={140} height={1} rx={0.5} fill="var(--gs-red)" className={laserStyle} />}
    </svg>
  );
}

const shelfLabelStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "4px",
  padding: "8px",
  borderRadius: "14px",
  backgroundColor: "var(--gs-label)",
});

const shelfCaptionStyle = css({
  fontFamily: "var(--gs-mono)",
  fontWeight: 500,
  fontSize: "12px",
  lineHeight: "16px",
  color: "var(--gs-bars)",
  fontVariantNumeric: "lining-nums tabular-nums",
});

/** A shelf code as its label prints it: "A - 001 - B". */
export const spacedShelf = (code: string) => code.split("-").join(" - ");

export function ShelfLabelArt({ code, laser, className }: { code: string; laser?: boolean; className?: string }) {
  return (
    <div className={cx(shelfLabelStyle, className)} role="img" aria-label={code}>
      <ShelfBars code={code} laser={laser} />
      <span className={shelfCaptionStyle}>{spacedShelf(code)}</span>
    </div>
  );
}

export function UpcLabelArt({ code, laser, className }: { code: string; laser?: boolean; className?: string }) {
  return (
    <div className={cx(shelfLabelStyle, className)}>
      <UpcBarcode code={code} laser={laser} />
    </div>
  );
}
