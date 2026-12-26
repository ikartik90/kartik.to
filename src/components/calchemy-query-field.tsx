"use client";

import { css, cx } from "../../styled-system/css";
import { menuIcon } from "../../styled-system/recipes";
import { Field } from "@/components/ui/input/field";
import SearchIcon from "@/assets/icons/search.svg";
import type { CalchemyQuery } from "@/hooks/use-calchemy-query";

const rowStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "md",
  flexShrink: 0,
  height: "token(spacing.4xl)",
  paddingInline: "lg",
  "&:not(:first-child)": {
    borderTopWidth: "token(borderWidths.divider)",
    borderTopStyle: "solid",
    borderTopColor: "border.field.default",
  },
});

const fieldStyle = css({
  flex: "1 0 0",
  minWidth: 0,
  height: "token(spacing.full)",
  padding: 0,
  border: "none",
  background: "transparent",
  color: "ink.field.default",
  textStyle: "bodySmall",
  caretColor: "ink.field.focus",
  focusVisibleRing: "none",
  _focusVisible: { boxShadow: "none" },
  "&::placeholder": { color: "ink.field.placeholder" },
  "&::-webkit-search-cancel-button": { display: "none" },
});

const iconStyle = menuIcon();

export interface CalchemyQueryFieldProps {
  query: CalchemyQuery;
  placeholder: string;
  onQueryChange?: (raw: string) => void;
  className?: string;
}

export function CalchemyQueryField({
  query,
  placeholder,
  onQueryChange,
  className,
}: CalchemyQueryFieldProps) {
  return (
    <div className={cx(rowStyle, className)}>
      <SearchIcon className={iconStyle} aria-hidden />
      <Field.Search
        className={fieldStyle}
        value={query.query}
        onValueChange={(raw) => {
          query.setQuery(raw);
          onQueryChange?.(raw);
        }}
        onKeyDown={query.onKeyDown}
        placeholder={placeholder}
        aria-label="Natural language date query"
      />
    </div>
  );
}
