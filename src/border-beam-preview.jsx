import React from "react";
import { BorderBeam } from "border-beam";
import "./border-beam-preview.css";

export const DEFAULT_BORDER_BEAM = {
  size: "md",
  colorVariant: "colorful",
  strength: 0.7,
  active: true,
  theme: "dark",
};

export function BorderBeamPreview({ values = DEFAULT_BORDER_BEAM }) {
  return (
    <div className="border-beam-demo">
      <BorderBeam
        size={values.size}
        colorVariant={values.colorVariant}
        strength={values.strength}
        active={values.active}
        theme={values.theme}
      >
        <article className={`border-beam-card border-beam-card--${values.theme}`}>
          <span className="border-beam-kicker">MOTIF COMPONENTS</span>
          <div className="border-beam-mark" aria-hidden="true">✳</div>
          <h2>Border Beam</h2>
          <p>A moving glow that traces the edge of your interface.</p>
          <button type="button">Explore components <span aria-hidden="true">↗</span></button>
        </article>
      </BorderBeam>
    </div>
  );
}
