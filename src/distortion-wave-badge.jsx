import React, { useEffect, useLayoutEffect, useRef } from "react";
import { bezierEase } from "distortion-waves";

const BADGE_PAD = 8;
const A = "/reference-assets/wave-components/";
const FILL = bezierEase(0.34, 1.35, 0.64, 1);
const SETTLE = bezierEase(0.22, 1, 0.36, 1);
const LAND = bezierEase(0.14, 2.56, 0.94, 1);
const POP_BACK = bezierEase(0.34, 1.96, 0.94, 1);
const EASE_OUT = bezierEase(0, 0, 0.58, 1);
const DIP_EASE = bezierEase(0.33, 1, 0.68, 1);
const DIP = 0.9;
const DIP_IN = 0.4;
const unit = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const images = new Map();
const ready = (image) => image.complete && image.naturalWidth > 0;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function asset(name, onLoad) {
  let image = images.get(name);
  if (!image) {
    image = new Image();
    image.src = `${A}${name}`;
    images.set(name, image);
  }
  if (!image.complete) image.addEventListener("load", onLoad, { once: true });
  return image;
}

/** Libraries.dev's live token/check badge, kept outside the wave snapshot. */
export function DistortionWaveBadge({ done = false, dip = false, sourceRef }) {
  const ref = useRef(null);
  const clock = useRef({ doneAt: -1, dipAt: -1, level: 1 });

  useLayoutEffect(() => {
    const now = performance.now();
    clock.current.level = clock.current.dipAt >= 0 ? dipLevel(now - clock.current.dipAt) : 1;
    clock.current.doneAt = done ? now : -1;
  }, [done]);

  useLayoutEffect(() => {
    clock.current.dipAt = dip ? performance.now() : -1;
  }, [dip]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    let frame = 0;
    let gone = false;
    const layer = document.createElement("canvas");
    const kick = () => {
      if (!frame && !gone) frame = requestAnimationFrame(paint);
    };
    const artwork = {
      token: asset("token-usdc-credits.svg", kick),
      coins: asset("coins-stacked.svg", kick),
      glyph: asset("success-glyph.svg", kick),
    };
    const paint = () => {
      frame = 0;
      if (gone) return;
      const moving = drawBadge(canvas, layer, artwork, { done, dip }, clock.current, performance.now());
      if (moving) frame = requestAnimationFrame(paint);
    };
    paint();
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
    };
  }, [done, dip]);

  const size = 46;
  const full = size + BADGE_PAD * 2;
  return (
    <span className="dw-badge-slot" ref={sourceRef} style={{ width: size, height: size }} aria-hidden="true">
      <canvas
        ref={ref}
        className="dw-badge-canvas"
        data-dw-live=""
        style={{ left: -BADGE_PAD, top: -BADGE_PAD, width: full, height: full }}
      />
    </span>
  );
}

function dipLevel(ms) {
  return 1 - (1 - DIP) * DIP_EASE(unit(ms / 1000 / DIP_IN));
}

function drawBadge(canvas, layer, artwork, badge, clock, now) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const size = 46;
  const full = size + BADGE_PAD * 2;
  const px = Math.round(full * dpr);
  for (const c of [canvas, layer]) {
    if (c.width !== px || c.height !== px) {
      c.width = px;
      c.height = px;
    }
  }

  let rest = 1, green = 0, blur = 0, hop = 0, scale = 1, wipe = 0.17, moving = false;
  if (badge.done && clock.doneAt >= 0) {
    const t = (now - clock.doneAt) / 1000;
    if (reducedMotion()) {
      rest = 0;
      green = 1;
      wipe = 0.85;
    } else {
      const cross = (1.5 * size) / 62;
      const rise = (6 * size) / 62;
      rest = 1 - EASE_OUT(unit(t / 0.245));
      green = Math.min(1, FILL(unit(t / 0.35)));
      blur = t < 0.1575 ? cross * FILL(t / 0.1575) : t < 0.4075 ? cross * (1 - SETTLE((t - 0.1575) / 0.25)) : 0;
      hop = t < 0.25 ? -rise * FILL(t / 0.25) : t < 0.55 ? -rise * (1 - LAND((t - 0.25) / 0.3)) : 0;
      scale = t < 0.15 ? 1 - 0.1 * SETTLE(t / 0.15) : t < 0.5 ? 0.9 + 0.1 * POP_BACK((t - 0.15) / 0.35) : 1;
      scale *= clock.level + (1 - clock.level) * SETTLE(unit(t / 0.15));
      wipe = 0.17 + 0.68 * SETTLE(unit((t - 0.23) / 0.6));
      moving = t < 0.85;
    }
  } else if (badge.dip && clock.dipAt >= 0 && !reducedMotion()) {
    const ms = now - clock.dipAt;
    scale = dipLevel(ms);
    moving = ms < DIP_IN * 1000;
  }

  const x = layer.getContext("2d");
  const out = canvas.getContext("2d");
  if (!x || !out) return false;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, px, px);
  x.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (full / 2), dpr * (full / 2 + hop));
  x.translate(-size / 2, -size / 2);
  if (rest > 0.001) {
    x.globalAlpha = rest;
    tokenFace(x, size, dpr, artwork);
  }
  if (green > 0.001) {
    x.globalAlpha = green;
    success(x, size, wipe, artwork.glyph);
  }
  x.globalAlpha = 1;
  out.setTransform(1, 0, 0, 1, 0, 0);
  out.clearRect(0, 0, px, px);
  if (blur > 0.01 && "filter" in out) out.filter = `blur(${blur * dpr}px)`;
  out.drawImage(layer, 0, 0);
  out.filter = "none";
  return moving;
}

function tokenFace(x, size, dpr, artwork) {
  const r = size / 2;
  outerShadow(x, size, dpr, 1, 0.5, "rgba(0, 0, 0, 0.24)");
  if (ready(artwork.token)) x.drawImage(artwork.token, 0, 0, size, size);
  if (ready(artwork.coins)) x.drawImage(artwork.coins, r - 12, r - 12, 24, 24);
  topLight(x, size, 0.06);
}

function outerShadow(x, size, dpr, y, blur, color) {
  const r = size / 2;
  x.save();
  x.beginPath();
  x.rect(-size, -size, size * 3, size * 3);
  x.arc(r, r, r, 0, Math.PI * 2, true);
  x.clip("evenodd");
  x.shadowColor = color;
  x.shadowOffsetY = y * dpr;
  x.shadowBlur = blur * dpr;
  circle(x, r, r, r);
  x.fillStyle = "#000";
  x.fill();
  x.restore();
}

function success(x, size, wipe, glyph) {
  const r = size / 2;
  circle(x, r, r, r);
  x.fillStyle = "#35ba00";
  x.fill();
  topLight(x, size, 0.3);
  if (!ready(glyph)) return;
  const g = size / 2;
  x.save();
  x.beginPath();
  x.rect(size / 4, size / 4, g * wipe, g);
  x.clip();
  x.drawImage(glyph, size / 4, size / 4, g, g);
  x.restore();
}

function topLight(x, size, alpha) {
  const r = size / 2;
  x.save();
  circle(x, r, r, r);
  x.clip();
  x.beginPath();
  x.arc(r, r, r, 0, Math.PI * 2);
  x.arc(r, r + 1, r, 0, Math.PI * 2, true);
  x.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  x.fill("evenodd");
  x.restore();
}

function circle(x, cx, cy, r) {
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
}
