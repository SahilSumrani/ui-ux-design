import React from "react";
import { BorderBeam } from "border-beam";
import "./border-beam-preview.css";

export function BorderBeamPreview({ values = {} }) {
  const beam = {
    size: values.size || "md",
    colorVariant: values.colorVariant || "colorful",
    strength: values.strength ?? 0.7,
    active: values.active ?? true,
    theme: values.theme || "dark",
  };

  return (
    <div className="border-beam-demo">
      <div className="border-beam-row-full">
        <BorderBeam {...beam}>
          <div className="beam-mock-chat" role="img" aria-label="Video prompt UI example with border beam effect">
            <span className="beam-mock-label">Prompt</span>
            <span className="beam-mock-prompt">Generate a video of Porsche car racing in 1980</span>
            <div className="beam-mock-actions"><span className="beam-mock-add">+</span><span className="beam-mock-generate">Generate</span></div>
          </div>
        </BorderBeam>
      </div>
      <div className="border-beam-row-split">
        <div className="border-beam-cell">
          <BorderBeam {...beam}><div className="beam-mock-icon" role="img" aria-label="Icon button UI example with border beam effect"><span /></div></BorderBeam>
        </div>
        <div className="border-beam-cell">
          <BorderBeam {...beam}><div className="beam-mock-search" role="img" aria-label="Search bar UI example with border beam effect"><span aria-hidden="true">⌕</span><span>Search</span></div></BorderBeam>
        </div>
      </div>
    </div>
  );
}
