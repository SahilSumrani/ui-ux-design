import React from "react";
import { BorderBeam } from "border-beam";
import "./border-beam-preview.css";

export function BorderBeamPreview() {
  return (
    <div className="border-beam-demo">
      <BorderBeam size="md" colorVariant="colorful" strength={0.7}>
        <div className="border-beam-example">Content</div>
      </BorderBeam>
    </div>
  );
}
