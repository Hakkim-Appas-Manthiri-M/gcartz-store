import { useEffect, useState } from "react";

import { GcartzMark } from "../navigation/GcartzLogo";

/* ============================================================
   GCARTZ — exclusive boot-up loader

   Sequence
   1. "Boot" — grid floor, scan-lines and HUD corners fade in
   2. Logo ring fills while the segmented bar charges up
   3. Status feed cycles through the boot messages
   4. "Ready" flash, then the screen splits open like a shutter
   ============================================================ */

const SESSION_KEY = "gcartz_intro_seen";

const FIRST_VISIT_DURATION = 2300;
const RETURN_VISIT_DURATION = 950;
const MAX_WAIT = 6500;

const SEGMENTS = 28;
const RING_RADIUS = 54;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const WORD = "GCARTZ".split("");

const STATUS_FEED = [
  { from: 0, label: "Booting game engine" },
  { from: 24, label: "Syncing your library" },
  { from: 50, label: "Compiling shaders" },
  { from: 74, label: "Connecting to GCARTZ network" },
  { from: 96, label: "Ready player one" },
];

const TIPS = [
  "Add games to your wishlist and never miss a price drop.",
  "Gift a game to a friend straight from its store page.",
  "Check the system requirements before you buy.",
  "Bought something? It lands in your library instantly.",
];

// Picked once when the module loads, so rendering stays pure.
const SESSION_TIP = TIPS[Math.floor(Math.random() * TIPS.length)];

function getStatusLabel(progress) {
  let label = STATUS_FEED[0].label;

  for (const item of STATUS_FEED) {
    if (progress >= item.from) label = item.label;
  }

  return label;
}

function readSeenFlag() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSeenFlag() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Storage can be unavailable (private mode). Safe to ignore.
  }
}

function PageLoader() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("loading"); // loading | ready | closing | done

  /*
   * Drive the progress value.
   * It eases towards 100 over a fixed duration, but is held at 94%
   * until the browser has finished loading the page.
   */
  useEffect(() => {
    const duration = readSeenFlag()
      ? RETURN_VISIT_DURATION
      : FIRST_VISIT_DURATION;

    const startedAt = performance.now();
    let pageLoaded = document.readyState === "complete";
    let frame = 0;
    let finished = false;

    const handleLoad = () => {
      pageLoaded = true;
    };

    window.addEventListener("load", handleLoad);

    const tick = (now) => {
      const elapsed = now - startedAt;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);

      let target = eased * 100;

      if (!pageLoaded && elapsed < MAX_WAIT) {
        target = Math.min(target, 94);
      }

      const value = Math.min(100, Math.floor(target));

      setProgress((previous) => (value > previous ? value : previous));

      if (value >= 100 && !finished) {
        finished = true;
        setPhase("ready");
        return;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  /*
   * ready → closing → done
   */
  useEffect(() => {
    if (phase === "ready") {
      const timer = window.setTimeout(() => setPhase("closing"), 520);
      return () => window.clearTimeout(timer);
    }

    if (phase === "closing") {
      writeSeenFlag();

      const timer = window.setTimeout(() => setPhase("done"), 900);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [phase]);

  /*
   * Lock page scroll while the loader is on screen.
   */
  useEffect(() => {
    if (phase === "done") return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [phase]);

  if (phase === "done") return null;

  const isReady = phase === "ready" || phase === "closing";
  const litSegments = Math.round((progress / 100) * SEGMENTS);
  const ringOffset = RING_LENGTH * (1 - progress / 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading GCARTZ"
      className={["gz-loader", phase === "closing" ? "is-closing" : ""].join(
        " ",
      )}
    >
      {/* Shutter panels */}
      <div className="gz-loader-panel gz-loader-panel--top" />
      <div className="gz-loader-panel gz-loader-panel--bottom" />

      {/* Stage */}
      <div className="gz-loader-stage">
        {/* Atmosphere */}
        <div className="gz-loader-glow" aria-hidden="true" />
        <div className="gz-loader-floor" aria-hidden="true" />
        <div className="gz-loader-scan" aria-hidden="true" />
        <div className="gz-loader-scanbar" aria-hidden="true" />
        <div className="gz-loader-vignette" aria-hidden="true" />

        {/* HUD corners */}
        <span className="gz-loader-corner gz-loader-corner--tl" />
        <span className="gz-loader-corner gz-loader-corner--tr" />
        <span className="gz-loader-corner gz-loader-corner--bl" />
        <span className="gz-loader-corner gz-loader-corner--br" />

        <p className="gz-loader-hud gz-loader-hud--tl">
          GCARTZ <span className="text-brand-400">//</span> STORE
        </p>

        <p className="gz-loader-hud gz-loader-hud--tr">
          <span
            className={[
              "mr-2 inline-block size-1.5 rounded-full align-middle",
              isReady ? "bg-emerald-400" : "animate-pulse bg-brand-400",
            ].join(" ")}
          />
          {isReady ? "SYSTEM ONLINE" : "SYSTEM BOOT"}
        </p>

        {/* Centre */}
        <div className="relative z-10 flex flex-col items-center px-6">
          {/* Logo + progress ring */}
          <div className="relative size-40 sm:size-44">
            <div className="gz-loader-orbit" aria-hidden="true" />
            <div className="gz-loader-orbit gz-loader-orbit--spin" aria-hidden="true" />

            <svg
              viewBox="0 0 120 120"
              className="absolute inset-0 size-full -rotate-90"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="gz-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8fc9ff" />
                  <stop offset="100%" stopColor="#0074e4" />
                </linearGradient>
              </defs>

              <circle
                cx="60"
                cy="60"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="3"
              />

              <circle
                cx="60"
                cy="60"
                r={RING_RADIUS}
                fill="none"
                stroke="url(#gz-ring)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={RING_LENGTH}
                strokeDashoffset={ringOffset}
                style={{
                  filter: "drop-shadow(0 0 6px rgba(26,140,255,0.9))",
                }}
              />
            </svg>

            <div className="absolute inset-0 grid place-items-center">
              <GcartzMark className="gz-loader-mark size-[74px] sm:size-20" />
            </div>
          </div>

          {/* Wordmark */}
          <h1 className="gz-loader-word gz-display mt-8 select-none !text-[40px] font-black leading-none tracking-[0.18em] text-white sm:!text-[52px]">
            {WORD.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className={[
                  "gz-loader-letter",
                  index === WORD.length - 1 ? "text-brand-400" : "",
                ].join(" ")}
                style={{ animationDelay: `${0.15 + index * 0.08}s` }}
              >
                {letter}
              </span>
            ))}
          </h1>

          <p className="gz-loader-tagline mt-3 !text-[11px] font-semibold uppercase tracking-[0.42em] text-slate-400">
            Your next game awaits
          </p>

          {/* Segmented progress */}
          <div className="mt-10 w-[min(360px,78vw)]">
            <div
              className="flex items-center gap-[3px]"
              aria-hidden="true"
            >
              {Array.from({ length: SEGMENTS }).map((_, index) => {
                const lit = index < litSegments;
                const head = lit && index === litSegments - 1 && !isReady;

                return (
                  <span
                    key={index}
                    className={[
                      "gz-loader-seg",
                      lit ? "is-on" : "",
                      head ? "is-head" : "",
                    ].join(" ")}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="min-w-0 truncate !text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                {isReady ? "Launching store" : getStatusLabel(progress)}
                <span className="gz-loader-caret">_</span>
              </p>

              <p className="gz-display shrink-0 !text-[13px] font-bold tabular-nums tracking-wider text-white">
                {String(progress).padStart(3, "0")}
                <span className="text-brand-400">%</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="gz-loader-tip">
          <span className="font-bold text-brand-400">TIP</span>
          <span className="mx-2 text-slate-600">/</span>
          {SESSION_TIP}
        </p>
      </div>
    </div>
  );
}

export default PageLoader;
