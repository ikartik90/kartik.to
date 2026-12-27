"use client";

import type { ReactNode } from "react";
import { css, cx } from "../../../../styled-system/css";
import ResetIcon from "@/assets/icons/reset.svg";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input/field";
import { OptionList } from "@/components/ui/input/option-list";
import { PropertiesPanel } from "@/components/ui/properties-panel";
import { Tooltip } from "@/components/ui/tooltip";
import { Typography } from "@/components/ui/typography";
import { ShelfLabelArt, UpcLabelArt } from "./barcodes";
import { PRODUCT } from "./data";
import { gstoreTheme } from "./palette";
import { pendingUnits, scanTargets, type PutawayState } from "./putaway";
import { SCENARIOS, shelfLabels } from "./scenarios";
import { usePutaway } from "./store";

const receiving = (state: PutawayState, upc: string) => {
  const units = Math.max(0, pendingUnits(state, state.carton, upc));
  if (units === 0) return "None in Receiving";
  return `${units} ${units === 1 ? "unit" : "units"} in Receiving`;
};

const gridStyle = css({ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "md" });

// The aimed label is ringed like the shader playground's current preset.
const pickStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "xs",
  padding: "sm",
  borderRadius: "token(radii.md)",
  borderWidth: "token(borderWidths.divider)",
  borderStyle: "solid",
  borderColor: "border.divider",
  color: "ink.paragraph",
  textAlign: "start",
  cursor: "pointer",
  focusVisibleRing: "outside",
  transition: "background-color 150ms ease",
  _hover: { backgroundColor: "bg.field.hover" },
  "&[aria-pressed=true]": {
    outlineWidth: "token(spacing.xs)",
    outlineStyle: "solid",
    outlineColor: "outline.focus",
    outlineOffset: "token(spacing.xs)",
  },
  "& > *": { maxWidth: "token(spacing.full)" },
  "& svg": { maxWidth: "token(spacing.full)", height: "auto" },
});

// The right two-fifths torn away, bars and caption with it.
const tornStyle = css({
  clipPath: "polygon(0 0, 62% 0, 57% 16%, 64% 33%, 56% 51%, 63% 68%, 55% 85%, 60% 100%, 0 100%)",
});

function Pick({ label, pressed, onClick, children }: { label: string; pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} className={pickStyle} onClick={onClick}>
      {children}
    </button>
  );
}

interface ScannerProps {
  aim: string | null;
  onAim: (id: string) => void;
  onScan: () => void;
  unreadable: boolean;
  scenario: string;
  onScenario: (id: string) => void;
  onRestart: () => void;
  onDismiss: () => void;
}

export function Scanner({ aim, onAim, onScan, unreadable, scenario, onScenario, onRestart, onDismiss }: ScannerProps) {
  const { state } = usePutaway();
  const loaded = SCENARIOS.find(({ id }) => id === scenario);
  const targets = scanTargets(state);
  const aimed = targets.shelves ? shelfLabels.some(({ id }) => id === aim) : targets.items.includes(aim ?? "");
  const hint = (
    <Field data-property-block>
      <Field.Hint>Click a label to aim the scanner, then press Scan.</Field.Hint>
    </Field>
  );
  return (
    <PropertiesPanel ariaLabel="Handheld scanner" dismissOnOutsidePointer={false} animateInset={false} onDismiss={onDismiss}>
      <PropertiesPanel.Header
        actions={
          <Button size="sm" emphasis="accent" disabled={!aimed} onClick={onScan}>
            Scan
          </Button>
        }
      >
        Handheld scanner
      </PropertiesPanel.Header>

      <PropertiesPanel.Group
        title="Scenarios"
        actions={
          <Button variant="icon" size="field" aria-label="Restart" onClick={onRestart}>
            <ResetIcon />
            <Button.Tooltip>
              <Tooltip.Text>Restart</Tooltip.Text>
            </Button.Tooltip>
          </Button>
        }
      >
        <OptionList size="sm" data-property-block value={scenario} onValueChange={onScenario}>
          <OptionList.Listbox aria-label="Scenarios">
            {SCENARIOS.map(({ id, name }) => (
              <OptionList.Option key={id} value={id}>
                {name}
              </OptionList.Option>
            ))}
          </OptionList.Listbox>
        </OptionList>
        {loaded && (
          <Field data-property-block>
            <Field.Hint>{loaded.description}</Field.Hint>
          </Field>
        )}
      </PropertiesPanel.Group>

      {targets.shelves && (
        <PropertiesPanel.Group title="Shelf labels">
          {hint}
          <div className={gridStyle} data-property-block>
            {shelfLabels.map((label) => {
              const pick = (
                <Pick
                  key={label.id}
                  label={label.tag ? `${label.tag}: ${label.code}` : label.code}
                  pressed={aim === label.id}
                  onClick={() => onAim(label.id)}
                >
                  <ShelfLabelArt code={label.code} className={cx(gstoreTheme, !label.readable && tornStyle)} />
                  {label.tag && (
                    <Typography type="caption" tag="span">
                      {label.tag}
                    </Typography>
                  )}
                </Pick>
              );
              if (label.readable) return pick;
              // Outside the button: a button's contents are presentational, so a status inside it goes unannounced.
              return (
                <div key={label.id} className={css({ display: "flex", flexDirection: "column", gap: "md" })}>
                  {pick}
                  <span role="status">
                    {unreadable && aim === label.id && (
                      <Typography type="caption" tag="span">
                        Label unreadable
                      </Typography>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </PropertiesPanel.Group>
      )}

      {targets.items.length > 0 && (
        <PropertiesPanel.Group title="Item labels">
          {hint}
          <div className={gridStyle} data-property-block>
            {targets.items.map((upc) => {
              const product = PRODUCT[upc];
              const tag = receiving(state, upc);
              return (
                <Pick key={upc} label={`${product.name}, size ${product.size}: ${tag}`} pressed={aim === upc} onClick={() => onAim(upc)}>
                  <UpcLabelArt code={upc} className={gstoreTheme} />
                  <Typography type="bodySmall" tag="span">
                    {product.name}, size {product.size}
                  </Typography>
                  <Typography type="caption" tag="span">
                    {tag}
                  </Typography>
                </Pick>
              );
            })}
          </div>
        </PropertiesPanel.Group>
      )}
    </PropertiesPanel>
  );
}
