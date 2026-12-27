import React, {useEffect, useRef} from "react";
import html from "./timer-code/timer.html?raw";
import css from "./timer-code/timer.css?raw";
import previewCss from "./timer-code/preview.css?raw";
import {mountTimer} from "./timer-code/timer-runtime.js";
import "./island-timer.css";

const markup = html.match(/<main class="stage">[\s\S]*?<\/main>/)?.[0] || "";
const scopedCss = css
  .replaceAll(":root", ":host")
  .replace("html,body{height:100%}", ".timer-root{height:100%}")
  .replace("  body{", "  .timer-root{")
  .replaceAll("min(2.95vw,24px)", "3cqw");

export function IslandTimer() {
  const ref = useRef(null);
  useEffect(() => {
    const host = ref.current;
    const root = host.shadowRoot || host.attachShadow({mode:"open"});
    root.innerHTML = '<style>' + scopedCss + previewCss + '</style><div class="timer-root" tabindex="0">' + markup + '</div>';
    const dispose = mountTimer(root);
    return () => { dispose(); root.innerHTML = ""; };
  }, []);
  return <div className="it-stage" ref={ref} />;
}
