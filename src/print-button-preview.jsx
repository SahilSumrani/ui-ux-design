import React from "react";
import { PrintButton } from "./print-button";

export const printDefaults = {
  label: "Print", printingLabel: "Printing", doneLabel: "Printed",
  pages: 5, pageDuration: 1.1, resetAfter: 3, successColor: "#16a34a", size: "md",
};

export function PrintButtonPreview({ values = printDefaults }) {
  return <div className="print-preview">
    <div className="print-preview-sample"><PrintButton {...values} /></div>
  </div>;
}

export function PrintButtonControls({ values, onChange }) {
  return <div className="wave-controls print-controls" aria-label="Print Button settings">
    {[["label", "Label"], ["printingLabel", "Printing label"], ["doneLabel", "Done label"]].map(([key, label]) =>
      <label key={key}>{label}<input value={values[key]} maxLength={24} onChange={e => onChange(key, e.target.value)} /></label>)}
    {[["pages", "Pages", 1, 20, 1], ["pageDuration", "Page duration", .3, 3, .1], ["resetAfter", "Reset after", 0, 10, .5]].map(([key, label, min, max, step]) =>
      <label key={key}>{label} · {values[key]}{key !== "pages" && "s"}<input type="range" min={min} max={max} step={step} value={values[key]} onChange={e => onChange(key, Number(e.target.value))} /></label>)}
    <label>Success colour<input type="color" value={values.successColor} onChange={e => onChange("successColor", e.target.value)} /></label>
    <section className="wave-control-group"><h3>Size</h3><div className="wave-type-grid">
      {[["sm", "Small"], ["md", "Medium"], ["lg", "Large"]].map(([key, label]) =>
        <button key={key} aria-pressed={values.size === key} className={values.size === key ? "active" : ""} onClick={() => onChange("size", key)}>{label}</button>)}
    </div></section>
  </div>;
}
