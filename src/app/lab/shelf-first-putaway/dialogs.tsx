"use client";

import { useId } from "react";
import { css, cx } from "../../../../styled-system/css";
import { Button, Divider, text } from "./parts";
import type { Action, Dialog } from "./putaway";
import { usePutaway } from "./store";

function Choice({ question, options }: { question: string; options: { label: string; action: Action }[] }) {
  const { dispatch } = usePutaway();
  const id = useId();
  return (
    <div
      role="dialog"
      aria-modal
      aria-labelledby={id}
      tabIndex={-1}
      className={css({
        outline: "none",
        position: "absolute",
        inset: 0,
        margin: "auto",
        height: "fit-content",
        // Android's dialog_enter and dialog_exit: scaled from 90% as it fades, on decelerate_quint and decelerate_cubic.
        transition: "scale 220ms var(--gs-ease-quint), opacity 150ms var(--gs-ease-cubic)",
        _starting: { scale: "0.9", opacity: 0 },
        "[data-closing] > * > &": { scale: "0.9", opacity: 0 },
        display: "flex",
        flexDirection: "column",
        width: "256px",
        backgroundColor: "var(--gs-bar)",
        border: "1px solid var(--gs-border)",
        borderRadius: "20px",
        overflow: "hidden",
      })}
    >
      <p id={id} className={cx(text({ size: "md", tone: "strong" }), css({ padding: "12px", textAlign: "center" }))}>
        {question}
      </p>
      {options.map(({ label, action }) => (
        <div key={label}>
          <Divider />
          <Button
            className={cx(text(), css({ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "40px", padding: "12px" }))}
            onClick={() => dispatch(action)}
          >
            {label}
          </Button>
        </div>
      ))}
    </div>
  );
}

export function DialogLayer({ dialog }: { dialog: Dialog }) {
  if (dialog.name === "reportLabel")
    return (
      <Choice
        question={`Report a barcode scanning issue on shelf ${dialog.shelf}?`}
        options={[
          { label: "Report damaged barcode", action: { type: "reportLabel" } },
          { label: "Dismiss", action: { type: "closeDialog" } },
        ]}
      />
    );
  return (
    <Choice
      question={`${dialog.code} does not match any shelf in the system`}
      options={[
        { label: "Pick shelf manually", action: { type: "unknownShelf", report: false } },
        { label: "Report and pick manually", action: { type: "unknownShelf", report: true } },
        { label: "Dismiss", action: { type: "closeDialog" } },
      ]}
    />
  );
}
