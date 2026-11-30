"use client";

import { useEffect, useRef, useState } from "react";
import { css, cx } from "../../../../styled-system/css";
import { CARTONS, SHELVES, type Shelf } from "./data";
import ChevronUpIcon from "./icons/chevron-up.svg";
import CloseIcon from "./icons/close.svg";
import SearchIcon from "./icons/search-field.svg";
import { Keyboard } from "./keyboard";
import { Button, Divider, SheetHandle, VerticalDivider, iconStyle, roundButton, text } from "./parts";
import { SheetFrame } from "./sheet-frame";
import { usePutaway } from "./store";

const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Shelves grouped under their section, in the order SHELVES lists them. */
function bySection(shelves: Shelf[]) {
  const sections = new Map<string, Shelf[]>();
  for (const shelf of shelves) sections.set(shelf.section, [...(sections.get(shelf.section) ?? []), shelf]);
  return [...sections].map(([section, list]) => ({ section, letter: list[0].code[0], shelves: list }));
}

const rowStyle = css({ display: "flex", alignItems: "center", width: "100%", height: "36px", flexShrink: 0 });

export function PickShelfSheet() {
  const { state, dispatch } = usePutaway();
  const [query, setQuery] = useState("");
  const [cartonOnly, setCartonOnly] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => input.current?.focus({ preventScroll: true }), []);

  const stocked = new Set(CARTONS[state.carton].lines.flatMap((line) => Object.keys(line.plan)));
  const wanted = squash(query);
  const sections = bySection(
    SHELVES.filter((shelf) => (!cartonOnly || stocked.has(shelf.code)) && squash(shelf.code).includes(wanted)),
  );
  const jump = (letter: string) =>
    list.current?.querySelector(`[data-letter="${letter}"]`)?.scrollIntoView?.({ block: "start" });

  return (
    <SheetFrame label="Pick a shelf manually" full>
      <div className={css({ position: "absolute", insetInline: 0, top: 0, zIndex: 1 })}>
        <SheetHandle onClose={() => dispatch({ type: "closeSheet" })} />
      </div>
      <div className={css({ position: "relative", display: "flex", flex: "1 0 0", minHeight: 0, gap: "6px", paddingInline: "16px 6px" })}>
        <div
          ref={list}
          className={css({ flex: "1 0 0", minWidth: 0, overflowY: "auto", scrollbarWidth: "none", paddingBlock: "20px 52px" })}
        >
          {sections.map(({ section, letter, shelves }) => (
            <section key={section} aria-label={section} data-letter={letter}>
              <h3 className={cx(rowStyle, text(), css({ paddingTop: "12px" }))}>{section}</h3>
              {shelves.map(({ code }) => (
                <div key={code}>
                  <Divider tone="inner" />
                  <Button
                    className={cx(rowStyle, text({ size: "md", tone: "strong", truncate: true }), css({ textAlign: "start" }))}
                    onClick={() => dispatch({ type: "pickShelf", code })}
                  >
                    {code}
                  </Button>
                </div>
              ))}
            </section>
          ))}
        </div>
        <nav
          aria-label="Jump to section"
          className={css({
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: "2px",
            fontFamily: "var(--gs-mono)",
            fontWeight: 500,
            color: "var(--gs-red)",
            fontVariantNumeric: "lining-nums tabular-nums",
          })}
        >
          {sections.map(({ section, letter }, index) => (
            <span key={section} className={css({ display: "contents" })}>
              {index > 0 && (
                <span aria-hidden className={css({ fontSize: "8px", lineHeight: "10px" })}>
                  •
                </span>
              )}
              <Button
                aria-label={section}
                className={css({ width: "8px", fontSize: "12px", lineHeight: "10px", textAlign: "center" })}
                onClick={() => jump(letter)}
              >
                {letter}
              </Button>
            </span>
          ))}
        </nav>
        <div
          className={css({
            position: "absolute",
            insetInline: 0,
            bottom: 0,
            display: "flex",
            gap: "8px",
            height: "44px",
            paddingInline: "16px",
            backgroundImage: "linear-gradient(to top, var(--gs-screen), var(--gs-screen-clear))",
          })}
        >
          <div
            className={css({
              display: "flex",
              flex: "1 0 0",
              alignItems: "center",
              gap: "8px",
              height: "32px",
              paddingInline: "4px 8px",
              backgroundColor: "var(--gs-card)",
              border: "1px solid var(--gs-border)",
              borderRadius: "16px",
            })}
          >
            <label className={css({ display: "flex", flex: "1 0 0", alignItems: "center", gap: "4px", minWidth: 0 })}>
              <SearchIcon aria-hidden className={iconStyle} />
              <input
                ref={input}
                type="search"
                aria-label="Find shelf"
                placeholder="Find shelf..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={css({
                  flex: "1 0 0",
                  minWidth: 0,
                  fontSize: "12px",
                  lineHeight: "16px",
                  fontWeight: 500,
                  color: "var(--gs-ink-soft)",
                  backgroundColor: "transparent",
                  outline: "none",
                  _placeholder: { color: "var(--gs-ink-soft)", opacity: 0.5 },
                  "&::-webkit-search-cancel-button": { display: "none" },
                })}
              />
            </label>
            <VerticalDivider />
            <Button
              aria-pressed={cartonOnly}
              className={cx(text({ weight: "semibold", tone: "ink" }), css({ display: "flex", alignItems: "center", gap: "4px" }))}
              onClick={() => setCartonOnly(!cartonOnly)}
            >
              {cartonOnly ? `Carton ${state.carton + 1} items` : "All shelves"}
              <ChevronUpIcon aria-hidden className={iconStyle} />
            </Button>
          </div>
          <Button aria-label="Close" className={roundButton({ tone: "card" })} onClick={() => dispatch({ type: "closeSheet" })}>
            <CloseIcon aria-hidden className={iconStyle} />
          </Button>
        </div>
      </div>
      <Divider />
      <Keyboard onKey={(letter) => setQuery((current) => current + letter)} onDelete={() => setQuery((current) => current.slice(0, -1))} />
    </SheetFrame>
  );
}
