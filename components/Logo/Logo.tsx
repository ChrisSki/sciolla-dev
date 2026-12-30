"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { createTowPlane, draw, isSettled, letGo, settle, step, type TowPlane } from "./towPlane";
import styles from "./Logo.module.css";

const REDUCED = "(prefers-reduced-motion: reduce)";
/*
 * How long the banner ripples after it wakes, slowing to a stop at the end. WCAG
 * 2.2.2 asks for a pause control on anything that moves by itself for longer
 * than 5 seconds.
 */
const RIPPLE_SECONDS = 4.5;
const SLOWING_SECONDS = 1;
/** When the name is out, in seconds, each time the logo shows it by itself. */
const SHOW = { from: 0.5, to: 3.4 };

/** How tall the logo is in CSS, in pixels. */
const HEIGHT = 44;
/** The logo's own units. The banner starts at 0. */
const VIEW = { y: -55, width: 195, height: 110 };
/** The plane notices a pointer this far away. */
const REACH = 120;

const PROPELLER = 15;

// Drawn on the server too, so the logo is there before any script runs.
const STILL = draw(createTowPlane(), 0);

/**
 * The banner drop that a click on another page's logo started. Every page has its
 * own logo, so the homepage's picks this up and carries on where that one left off.
 */
let dropOnTheWayHome: TowPlane | null = null;

/**
 * A plane towing the initials on a banner. Hovering or focusing the link it's
 * in unfolds the banner into the full name, and so does the page loading or a
 * tap, for a few seconds. The plane follows the pointer up and down. On a click it
 * lets go: the banner falls to the ground (--logo-ground below the logo's middle)
 * and leaves the name behind in black, until the plane comes back for a new one.
 * With reduced motion the name just appears on the banner. It's a decorative
 * picture for inside a link, so the link needs an accessible name.
 */
export function Logo() {
  const svg = useRef<SVGSVGElement>(null);
  const banner = useRef<SVGPathElement>(null);
  const cutout = useRef<SVGPathElement>(null);
  const letters = useRef<SVGPathElement>(null);
  const lettersOnBanner = useRef<SVGPathElement>(null);
  const rope = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const propeller = useRef<SVGEllipseElement>(null);
  const cutoutId = useId();

  // Before the first paint, so a drop that's carried over doesn't blink.
  useLayoutEffect(() => {
    const el = svg.current;
    const link = el?.closest("a");
    if (!el || !link) return;

    const reduced = window.matchMedia(REDUCED);
    const isHome = link.pathname === window.location.pathname;
    const arriving = isHome && !reduced.matches ? dropOnTheWayHome : null;
    const tow = arriving ?? createTowPlane();
    let hovered = false;
    let focused = false;
    let steer: number | null = null;
    /** Seconds into showing the name by itself. */
    let shown = arriving ? Infinity : 0;
    let awake = 0;
    let frame = 0;
    let last = 0;

    const isUnfolded = () => hovered || focused || (shown > SHOW.from && shown < SHOW.to);

    const paint = (spinning: boolean) => {
      // Read as it falls, since the ground moves when the header changes layout.
      const ground =
        tow.drop === null ? 0 : parseFloat(getComputedStyle(el).getPropertyValue("--logo-ground"));
      const next = draw(tow, (ground * VIEW.height) / HEIGHT);
      banner.current?.setAttribute("d", next.banner);
      cutout.current?.setAttribute("d", next.banner);
      letters.current?.setAttribute("d", next.letters);
      lettersOnBanner.current?.setAttribute("d", next.letters);
      rope.current?.setAttribute("d", next.rope);
      plane.current?.setAttribute("transform", next.plane);
      plane.current?.setAttribute("visibility", next.planeInSight ? "visible" : "hidden");
      const blade = spinning ? 4 + 11 * Math.abs(Math.sin(tow.time * 23)) : PROPELLER;
      propeller.current?.setAttribute("ry", blade.toFixed(1));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
      last = now;
      awake = Math.max(0, awake - dt);
      shown += dt;
      tow.time += dt * Math.min(1, awake / SLOWING_SECONDS);
      // Two small steps keep the springs stable on a slow frame.
      step(tow, isUnfolded(), steer, dt / 2);
      step(tow, isUnfolded(), steer, dt / 2);
      const moving = awake > 0 || !isSettled(tow, isUnfolded());
      paint(moving);
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        settle(tow, hovered || focused);
        paint(false);
        return;
      }
      awake = RIPPLE_SECONDS;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reduced.matches) return;
      const box = el.getBoundingClientRect();
      const scale = VIEW.height / box.height;
      const x = (event.clientX - box.left) * scale;
      const y = (event.clientY - box.top) * scale + VIEW.y;
      const beside = Math.max(0, -x, x - VIEW.width);
      const wasNear = steer !== null;
      steer = hovered || Math.hypot(beside, y) < REACH ? y : null;
      if (steer !== null || wasNear) wake();
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      wake();
    };
    const onLeave = () => {
      if (!hovered) return;
      hovered = false;
      shown = Infinity;
      wake();
    };
    const onGone = () => {
      if (steer === null) return;
      steer = null;
      wake();
    };
    const onFocus = () => {
      // Only for the keyboard: a click focuses the link too, and would keep it open.
      focused = link.matches(":focus-visible");
      if (focused) wake();
    };
    const onBlur = () => {
      if (!focused) return;
      focused = false;
      shown = Infinity;
      wake();
    };
    const onClick = (event: MouseEvent) => {
      // Opening the link in a new tab leaves this page as it is.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (reduced.matches) return;
      shown = Infinity;
      letGo(tow);
      if (!isHome) dropOnTheWayHome = tow;
      wake();
    };

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener("pointermove", onMove, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", onGone, { signal });
    link.addEventListener("pointerenter", onEnter, { signal });
    link.addEventListener("pointerleave", onLeave, { signal });
    link.addEventListener("focus", onFocus, { signal });
    link.addEventListener("blur", onBlur, { signal });
    link.addEventListener("click", onClick, { signal });

    if (arriving) paint(true);
    wake();
    // A frame later, because React's development mode runs this effect twice.
    const forgetDrop = requestAnimationFrame(() => (dropOnTheWayHome = null));

    return () => {
      events.abort();
      cancelAnimationFrame(forgetDrop);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox={`0 ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      className={styles.logo}
    >
      <path ref={rope} d={STILL.rope} className={styles.rope} />
      <path ref={banner} d={STILL.banner} className={styles.ink} />
      <path ref={letters} d={STILL.letters} className={styles.ink} />
      <clipPath id={cutoutId}>
        <path ref={cutout} d={STILL.banner} />
      </clipPath>
      <path
        ref={lettersOnBanner}
        d={STILL.letters}
        className={styles.paper}
        clipPath={`url(#${cutoutId})`}
      />
      {/* Its tow hook, at the tail, is at 0,0. */}
      <g ref={plane} transform={STILL.plane}>
        <path
          className={styles.ink}
          d="M0-2L37-10Q42-15 48-15H57Q61-14 64-7L77-6Q82-4 82 0Q82 5 77 6L62 9Q50 11 40 8L1 3ZM2 1L-5-16Q-3-19 3-18Q8-17 10-12L18-3ZM34-15Q36-21 47-21Q60-20 69-15Q60-13 34-15ZM81-3Q86-2 86 0Q86 2 81 3Z"
        />
        <path className={styles.paper} d="M45-11H49V-5H41ZM51.5-11H56.5Q59-10 61-5H51.5Z" />
        <path className={styles.struts} d="M59 7L63 14M-7 0H9M4 3L3 6" />
        <circle className={styles.ink} cx="63.5" cy="15" r="4.4" />
        <circle className={styles.ink} cx="3" cy="7" r="1.8" />
        <ellipse ref={propeller} className={styles.ink} cx="84.5" cy="0" rx="1.3" ry={PROPELLER} />
      </g>
    </svg>
  );
}
