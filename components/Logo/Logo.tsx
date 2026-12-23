"use client";

import { useEffect, useRef } from "react";
import { INITIALS } from "./initials";
import {
  bend,
  blobPoints,
  createBody,
  isAtRest,
  REACH,
  smoothPath,
  step,
  straightPath,
  type SoftBody,
  type Touch,
} from "./softBody";
import styles from "./Logo.module.css";

const REDUCED = "(prefers-reduced-motion: reduce)";
/*
 * How long the blob drifts after it wakes, slowing to a stop at the end. WCAG
 * 2.2.2 asks for a pause control on anything that moves by itself for longer
 * than 5 seconds.
 */
const DRIFT_SECONDS = 4;
const SLOWING_SECONDS = 1;

const VIEW = { x: -57, y: -55, width: 114, height: 110 };

const blobPath = (body: SoftBody, time: number) => smoothPath(blobPoints(body, time));
const lettersPath = (body: SoftBody, time: number) =>
  INITIALS.map((letter) => straightPath(bend(body, time, letter))).join("");

// Drawn on the server too, so the logo is there before any script runs.
const STILL = createBody();
const STILL_BLOB = blobPath(STILL, 0);
const STILL_LETTERS = lettersPath(STILL, 0);

/**
 * The initials in a soft blob. It drifts for a few seconds and settles, then
 * wakes when the pointer moves near: it leans in, dents where it's touched and
 * wobbles when pressed. With reduced motion it stays still. It's a decorative
 * picture for inside a link, so the link needs an accessible name.
 */
export function Logo() {
  const svg = useRef<SVGSVGElement>(null);
  const blob = useRef<SVGPathElement>(null);
  const letters = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = svg.current;
    const link = el?.closest("a");
    if (!el || !link) return;

    const reduced = window.matchMedia(REDUCED);
    const body = createBody();
    const touch: Touch = { pointer: null, pressed: false };
    let time = 0;
    let awake = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      blob.current?.setAttribute("d", blobPath(body, time));
      letters.current?.setAttribute("d", lettersPath(body, time));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
      last = now;
      awake = Math.max(0, awake - dt);
      time += dt * Math.min(1, awake / SLOWING_SECONDS);
      // Two small steps keep the springs stable on a slow frame.
      step(body, touch, dt / 2);
      step(body, touch, dt / 2);
      draw();
      const moving = awake > 0 || !isAtRest(body);
      frame = moving && !reduced.matches ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      awake = DRIFT_SECONDS;
      if (frame || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const follow = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const scale = VIEW.width / box.width;
      const x = (event.clientX - box.left) * scale + VIEW.x;
      const y = (event.clientY - box.top) * scale + VIEW.y;
      const wasNear = touch.pointer !== null;
      touch.pointer = Math.hypot(x, y) < REACH ? [x, y] : null;
      if (touch.pointer || wasNear) wake();
    };
    const forget = () => {
      if (touch.pointer || touch.pressed) wake();
      touch.pointer = null;
      touch.pressed = false;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") follow(event);
    };
    const onDown = (event: PointerEvent) => {
      follow(event);
      touch.pressed = true;
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerType === "touch") forget();
      else touch.pressed = false;
    };

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener("pointermove", onMove, { passive: true, signal });
    window.addEventListener("pointerup", onUp, { signal });
    window.addEventListener("pointercancel", forget, { signal });
    document.documentElement.addEventListener("pointerleave", forget, { signal });
    link.addEventListener("pointerdown", onDown, { signal });
    link.addEventListener("focus", wake, { signal });
    wake();

    return () => {
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      className={styles.logo}
    >
      <path ref={blob} d={STILL_BLOB} className={styles.blob} />
      <path ref={letters} d={STILL_LETTERS} className={styles.letters} />
    </svg>
  );
}
