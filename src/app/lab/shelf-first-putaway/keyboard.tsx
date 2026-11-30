"use client";

import type { ReactNode } from "react";
import { css, cva, cx } from "../../../../styled-system/css";
import DeleteIcon from "./icons/key-delete.svg";
import EmojiIcon from "./icons/key-emoji.svg";
import GlobeIcon from "./icons/key-globe.svg";
import SearchIcon from "./icons/key-search.svg";
import ShiftIcon from "./icons/key-shift.svg";
import { Button, iconStyle } from "./parts";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const keyStyle = cva({
  base: {
    position: "relative",
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    width: "30px",
    height: "36.33px",
    borderRadius: "3.333px",
    fontFamily: "var(--gs-android)",
    fontSize: "20px",
    color: "white",
  },
  variants: {
    width: { key: {}, wide: { width: "47.66px" }, space: { width: "137.4px" } },
    label: {
      glyph: {},
      text: { fontSize: "14px", fontWeight: 500 },
      caption: { alignItems: "flex-end", paddingBottom: "4px", fontSize: "12px", opacity: 0.7 },
    },
    dim: { true: { opacity: 0.5 } },
  },
  defaultVariants: { width: "key", label: "glyph" },
});

type KeyLook = Parameters<typeof keyStyle>[0];

const hintStyle = css({
  position: "absolute",
  top: "0",
  right: "1px",
  width: "14.667px",
  fontSize: "8.333px",
  fontWeight: 500,
  lineHeight: "12.667px",
  textAlign: "center",
  opacity: 0.5,
});

function Key({ children, look, label, onPress }: { children: ReactNode; look?: KeyLook; label?: string; onPress?: () => void }) {
  if (!onPress) return <span className={keyStyle(look)}>{children}</span>;
  return (
    // Keeps focus in the search field, as a real keyboard does.
    <Button aria-label={label} className={keyStyle(look)} onMouseDown={(event) => event.preventDefault()} onClick={onPress}>
      {children}
    </Button>
  );
}

/** The Android keyboard the shelf search opens. Letters and Delete type; the other keys are pictures. */
export function Keyboard({ onKey, onDelete }: { onKey: (letter: string) => void; onDelete: () => void }) {
  const letters = (row: string, hints = false) =>
    [...row].map((letter, index) => (
      <Key key={letter} onPress={() => onKey(letter)}>
        {letter}
        {hints && (
          <span aria-hidden className={hintStyle}>
            {(index + 1) % 10}
          </span>
        )}
      </Key>
    ));
  const rowStyle = css({ display: "flex", gap: "5.66px" });
  return (
    <div
      role="group"
      aria-label="Keyboard"
      className={css({
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        width: "360px",
        height: "194.667px",
        flexShrink: 0,
        padding: "11.66px 4.33px 9.67px 4.68px",
      })}
    >
      <div className={rowStyle}>{letters(ROWS[0], true)}</div>
      <div className={cx(rowStyle, css({ paddingInlineStart: "18px" }))}>{letters(ROWS[1])}</div>
      <div className={rowStyle}>
        <Key look={{ width: "wide", dim: true }}>
          <ShiftIcon aria-hidden className={iconStyle} />
        </Key>
        {letters(ROWS[2])}
        <Key look={{ width: "wide" }} label="Delete" onPress={onDelete}>
          <DeleteIcon aria-hidden className={iconStyle} />
        </Key>
      </div>
      <div className={rowStyle}>
        <Key look={{ width: "wide", label: "text" }}>?123</Key>
        <Key>
          <EmojiIcon aria-hidden className={cx(iconStyle, css({ position: "absolute", top: "6px" }))} />,
        </Key>
        <Key>
          <GlobeIcon aria-hidden className={iconStyle} />
        </Key>
        <Key look={{ width: "space", label: "caption" }}>
          English (US)
        </Key>
        <Key>.</Key>
        <Key look={{ width: "wide" }}>
          <SearchIcon aria-hidden className={iconStyle} />
        </Key>
      </div>
    </div>
  );
}
