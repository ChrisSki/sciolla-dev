"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DeployRecording } from "@/lib/deploy-art/launch";
import { t as translate, uiLocale, type MessageId } from "@/lib/i18n";
import { paint, type Theme } from "./paint";
import { buildModel, sceneAt, SWAP } from "./scene";
import { beatAt, BEATS, END, LENGTH, realMs, START, type Beat } from "./timeline";
import styles from "./DeployReplay.module.css";

type Phase = "idle" | "playing" | "paused" | "done";

const HOLD_MS = 900;
const RELEASE_MS = 280;
const FADE_MS = 350;

const t = (id: MessageId, vars?: Record<string, string>) => translate(uiLocale, id, vars);

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * Replays one recorded deploy. Hold the button and the slab tips up, the new
 * version is built on its underside while the old one stays on top, and then
 * it turns over.
 */
export function DeployReplay({ recording }: { recording: DeployRecording }) {
  const model = useMemo(() => buildModel(recording), [recording]);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  const [phase, setPhase] = useState<Phase>("idle");
  const [beat, setBeat] = useState<Beat>("code");

  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const liveTag = useRef<HTMLSpanElement>(null);
  const nextTag = useRef<HTMLSpanElement>(null);

  // Everything that changes per frame lives here, not in React state.
  const engine = useRef({
    phase: "idle" as Phase,
    beat: "code" as Beat,
    t: 0,
    hold: 0,
    holding: false,
    gesture: false,
    frame: 0,
    last: 0,
    theme: null as Theme | null,
    // Reduced motion: the still on show, and the one it's fading from.
    still: 0,
    fadeFrom: 0,
    fadeAt: -Infinity,
  });
  const reducedRef = useRef(reduced);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const draw = useCallback(
    (now: number) => {
      const state = engine.current;
      const el = canvas.current;
      const context = el?.getContext("2d");
      const tip = state.phase === "idle" || state.phase === "done" ? state.hold : 1;

      if (el && context) {
        if (!state.theme) {
          const css = getComputedStyle(el);
          state.theme = {
            ink: css.getPropertyValue("--color-ink").trim() || "#0a0a0a",
            paper: css.getPropertyValue("--color-paper").trim() || "#ffffff",
            font: css.fontFamily,
          };
        }
        const size = { width: el.clientWidth, height: el.clientHeight };
        const ratio = el.width / Math.max(1, size.width);
        const show = (time: number, alpha: number) => {
          context.globalAlpha = alpha;
          paint(context, sceneAt(model, time > 0 ? 1 : tip, time), size, state.theme!);
        };
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, size.width, size.height);

        if (reducedRef.current) {
          // No motion: each beat is a still, and stills cross-fade.
          const still = state.t <= 0 ? 0 : state.t >= END ? END : START[beatAt(state.t).beat] + LENGTH[beatAt(state.t).beat] - 1;
          if (still !== state.still) {
            state.fadeFrom = state.still;
            state.still = still;
            state.fadeAt = state.phase === "playing" ? now : -Infinity;
          }
          const fade = Math.min(1, (now - state.fadeAt) / FADE_MS);
          if (fade < 1) {
            show(state.fadeFrom, 1 - fade);
            show(still, fade);
          } else show(still, 1);
        } else show(state.t, 1);
        context.globalAlpha = 1;
      }

      const seconds = (realMs(state.t, recording) / 1000).toFixed(1);
      if (clock.current) clock.current.textContent = t("lab.replay.seconds", { seconds });
      if (slider.current) {
        slider.current.value = String(Math.round((state.t / END) * 1000));
        slider.current.style.setProperty("--played", String(state.t / END));
      }
      button.current?.style.setProperty("--hold", String(state.phase === "idle" || state.phase === "done" ? state.hold : 0));
      const swapped = state.t >= START.live + SWAP;
      if (nextTag.current) {
        const building = state.phase !== "idle" && state.t > 0 && !swapped;
        nextTag.current.style.opacity = building ? "1" : "0";
      }
      // The live tag pulses once as the new version takes over.
      if (liveTag.current) liveTag.current.dataset.swapped = String(swapped);
    },
    [model, recording],
  );

  const tick = useCallback(
    function step(now: number) {
      const state = engine.current;
      const dt = Math.min(50, now - state.last);
      state.last = now;
      const resting = state.phase === "idle" || state.phase === "done";

      if (resting && state.holding) {
        state.hold = Math.min(1, state.hold + dt / HOLD_MS);
        if (state.hold >= 1) {
          state.holding = false;
          state.phase = "playing";
          setPhase("playing");
        }
      } else if (resting && state.hold > 0) {
        state.hold = Math.max(0, state.hold - dt / RELEASE_MS);
      } else if (state.phase === "playing") {
        state.t = Math.min(END, state.t + dt);
        if (state.t >= END) {
          state.phase = "done";
          state.hold = 0;
          setPhase("done");
        }
      }

      const { beat: current } = beatAt(state.t);
      if (current !== state.beat) {
        state.beat = current;
        setBeat(current);
      }
      draw(now);

      const fading = now - state.fadeAt < FADE_MS;
      const moving = state.phase === "playing" || (state.phase !== "paused" && (state.holding || state.hold > 0));
      state.frame = moving || fading ? requestAnimationFrame(step) : 0;
    },
    [draw],
  );

  const run = useCallback(() => {
    const state = engine.current;
    if (state.frame) return;
    state.last = performance.now();
    state.frame = requestAnimationFrame(tick);
  }, [tick]);

  const setEnginePhase = useCallback((next: Phase) => {
    engine.current.phase = next;
    setPhase(next);
  }, []);

  /** Back to the start. A finished replay looks the same as a fresh one. */
  const rewind = () => {
    const state = engine.current;
    state.t = 0;
    state.hold = 0;
    state.still = 0;
    state.fadeAt = -Infinity;
  };

  const startHold = () => {
    const state = engine.current;
    if (state.phase === "done") {
      rewind();
      setEnginePhase("idle");
    }
    state.holding = true;
    state.gesture = true;
    run();
  };

  const endHold = () => {
    const state = engine.current;
    if (!state.gesture) return;
    state.holding = false;
    // The click that follows this release belongs to the hold.
    setTimeout(() => {
      state.gesture = false;
    });
  };

  const canHold = () => {
    const { phase: now } = engine.current;
    return (now === "idle" || now === "done") && !reducedRef.current;
  };

  const onClick = () => {
    const state = engine.current;
    if (state.gesture) return;
    if (state.phase === "playing") {
      setEnginePhase("paused");
      return;
    }
    // Paused, or a click with no hold: assistive tech, or reduced motion.
    if (state.phase !== "paused" || state.t >= END) rewind();
    state.hold = 1;
    setEnginePhase("playing");
    run();
  };

  const onScrub = (value: number) => {
    const state = engine.current;
    state.t = (value / 1000) * END;
    state.hold = 0;
    state.holding = false;
    state.fadeAt = -Infinity;
    setEnginePhase(state.t >= END ? "done" : "paused");
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.last = performance.now();
    tick(state.last);
  };

  // Keep the canvas sharp at any size, and stop when it's scrolled away.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const state = engine.current;
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      draw(performance.now());
    });
    resize.observe(el);
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && state.phase === "playing") setEnginePhase("paused");
    });
    visible.observe(el);
    // The pages use the site's font, which may load after the first frame.
    document.fonts?.ready.then(() => {
      state.theme = null;
      draw(performance.now());
    });
    return () => {
      resize.disconnect();
      visible.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, [draw, setEnginePhase]);

  useEffect(() => {
    draw(performance.now());
  }, [draw, reduced]);

  const counts = { files: String(recording.files.length), bundles: String(recording.bundles.length) };
  const caption =
    phase === "idle"
      ? t("lab.replay.caption.ready")
      : phase === "done"
        ? t("lab.replay.caption.live")
        : t(`lab.replay.caption.${beat}`, counts);
  const label =
    phase === "playing"
      ? t("lab.replay.pause")
      : phase === "paused"
        ? t("lab.replay.play")
        : t(reduced ? "lab.replay.ship" : "lab.replay.hold");

  return (
    <div className={styles.replay}>
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label={t("lab.replay.picture")} />
        <span ref={liveTag} className={`${styles.tag} ${styles.live}`}>{t("lab.replay.live")}</span>
        <span ref={nextTag} className={`${styles.tag} ${styles.next}`} style={{ opacity: 0 }}>
          {t("lab.replay.next")}
        </span>
        <span ref={clock} className={styles.clock}>
          {t("lab.replay.seconds", { seconds: "0.0" })}
        </span>
      </div>

      <div className={styles.controls}>
        <p className={styles.caption} aria-live="polite">
          {caption}
        </p>
        <button
          ref={button}
          type="button"
          className={styles.button}
          onPointerDown={(event) => {
            if (event.button !== 0 || !canHold()) return;
            // Drifting off the button mid-hold doesn't end the hold.
            event.currentTarget.setPointerCapture(event.pointerId);
            startHold();
          }}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onKeyDown={(event) => {
            if ((event.key === " " || event.key === "Enter") && !event.repeat && canHold()) startHold();
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") endHold();
          }}
          onBlur={endHold}
          onContextMenu={(event) => {
            if (engine.current.holding) event.preventDefault();
          }}
          onClick={onClick}
        >
          <span className={styles.label}>{label}</span>
        </button>
      </div>

      <input
        ref={slider}
        type="range"
        className={styles.timeline}
        min={0}
        max={1000}
        defaultValue={0}
        aria-label={t("lab.replay.timeline")}
        aria-valuetext={phase === "idle" ? t("lab.replay.beat.ready") : t(`lab.replay.beat.${phase === "done" ? "live" : beat}`)}
        style={{ "--beats": beatStops } as React.CSSProperties}
        onChange={(event) => onScrub(Number(event.target.value))}
      />
    </div>
  );
}

/** Where each beat ends along the timeline, as a gradient that leaves gaps. */
const beatStops = BEATS.slice(0, -1)
  .map((name) => {
    const at = ((START[name] + LENGTH[name]) / END) * 100;
    return `transparent calc(${at}% - 1.5px), var(--color-paper) calc(${at}% - 1.5px) calc(${at}% + 1.5px), transparent calc(${at}% + 1.5px)`;
  })
  .join(", ");
