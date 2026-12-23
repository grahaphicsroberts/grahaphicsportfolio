"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

// A motel's NO VACANCY sign, read as the studio's calendar. The whole sign runs
// green while there is room for a project, with the NO panel dark; when the
// calendar is full the NO lights and the sign turns red. A lit NO stutters now
// and then the way an old transformer does.

const NEON = {
  green: { core: "#dcfce7", glow: "#22c55e" },
  red: { core: "#ffe4e6", glow: "#ff2d55" },
};

// Glass that carries no light: the NO while it is switched off, and the
// painted-out runs of tube that carry the gas from one letter to the next.
// Visible against the dark, so both read as tube rather than as gaps.
const UNLIT = "#2a2a2a";

// Seconds between one stutter and the next, and milliseconds each blink holds.
const FLICKER_GAP_MIN = 2.5;
const FLICKER_GAP_MAX = 7;
const BLINK_MIN = 40;
const BLINK_MAX = 150;

const between = (min: number, max: number) => min + Math.random() * (max - min);

type Neon = (typeof NEON)[keyof typeof NEON];

const litText = ({ core, glow }: Neon): React.CSSProperties => ({
  color: core,
  textShadow: [
    `0 0 2px ${core}`,
    `0 0 6px ${core}`,
    `0 0 12px ${glow}`,
    `0 0 24px ${glow}`,
    `0 0 48px ${glow}`,
    `0 0 90px ${glow}`,
  ].join(", "),
});

const litTube = ({ core, glow }: Neon): React.CSSProperties => ({
  ...litText({ core, glow }),
  borderColor: core,
  boxShadow: `0 0 6px ${glow}, 0 0 20px ${glow}99, 0 0 48px ${glow}55, inset 0 0 6px ${glow}, inset 0 0 16px ${glow}55`,
});

// Where the tube runs between each pair of letters: dipping under the
// baseline or arching over the cap line, whichever is nearer to the stroke the
// first letter ends on and the next one starts from.
type Route = "under" | "over";

const ROUTES: Record<string, Route[]> = {
  NO: ["over"],
  AVAILABILITY: [
    "over", // A to V
    "over", // V to A
    "under", // A to I
    "under", // I to L
    "under", // L to A
    "under", // A to B
    "over", // B to I
    "over", // I to L
    "under", // L to I
    "over", // I to T
    "over", // T to Y
  ],
};

// With line-height at 1, the system sans puts the cap line about 0.18em down
// each letter's box and the baseline about 0.88em down. The runs tuck 0.05em
// into the letter at either end so they read as leaving the stroke.
const runStyle = (route: Route, tracking: string): React.CSSProperties => ({
  left: `calc(100% - ${tracking} - 0.22em)`,
  width: `calc(${tracking} + 0.44em)`,
  height: "0.26em",
  top: route === "under" ? "0.83em" : "-0.03em",
  borderColor: UNLIT,
  borderStyle: "solid",
  borderWidth: route === "under" ? "0 0.09em 0.09em" : "0.09em 0.09em 0",
  borderRadius: route === "under" ? "0 0 999px 999px" : "999px 999px 0 0",
});

const TubeLettering = ({
  word,
  tracking,
}: {
  word: keyof typeof ROUTES;
  tracking: string;
}) => {
  const letters = [...word];
  return (
    <span
      className="inline-flex leading-none"
      style={{ letterSpacing: tracking, marginRight: `-${tracking}` }}
    >
      {letters.map((letter, i) => (
        <span key={i} className="relative inline-block">
          {/* The letter in three layers: its glow, then the painted run
              over the glow so it reads dark, then the bright tube over the
              run so the lit stroke hides where the tube turns. */}
          <span className="absolute inset-0 text-transparent">{letter}</span>
          {i < letters.length - 1 && (
            <span
              className="absolute"
              style={runStyle(ROUTES[word][i], tracking)}
            />
          )}
          <span className="relative [text-shadow:none]">{letter}</span>
        </span>
      ))}
    </span>
  );
};

export default function AvailabilitySign({ available }: { available: boolean }) {
  const reduceMotion = useReducedMotion();
  const neon = available ? NEON.green : NEON.red;

  // How bright the NO is burning, 0 to 1. Only ever below 1 mid-stutter.
  const [brightness, setBrightness] = useState(1);

  useEffect(() => {
    setBrightness(1);
    if (available || reduceMotion) return;

    let timer = 0;

    const stutter = () => {
      // An even count of blinks, so every stutter ends with the tube back on.
      let blinks = Math.round(between(1, 3)) * 2;
      const blink = () => {
        blinks -= 1;
        setBrightness(blinks % 2 === 1 ? between(0.05, 0.35) : 1);
        timer = window.setTimeout(
          blinks > 0 ? blink : wait,
          between(BLINK_MIN, BLINK_MAX),
        );
      };
      blink();
    };

    const wait = () => {
      timer = window.setTimeout(
        stutter,
        between(FLICKER_GAP_MIN, FLICKER_GAP_MAX) * 1000,
      );
    };

    wait();
    return () => window.clearTimeout(timer);
  }, [available, reduceMotion]);

  const noBrightness = available ? 0 : brightness;

  return (
    <div>
      <span className="sr-only">
        {available
          ? "The studio is currently taking on new projects."
          : "The studio is not currently taking on new projects."}
      </span>

      <div
        aria-hidden="true"
        className="inline-flex select-none flex-col items-center gap-2 rounded-2xl border-2 px-6 py-4 backdrop-blur-sm transition-[color,border-color,box-shadow,text-shadow] duration-700 md:px-7 md:py-5"
        style={{
          ...litTube(neon),
          // The wash the tubes throw onto the board behind them.
          background: `radial-gradient(ellipse at center, ${neon.glow}26, transparent 70%), rgb(10 10 10 / 0.85)`,
        }}
      >
        {/* The dark tube always sits underneath, and the lit one is laid
            over it, so a stutter dims the glow rather than the glass. */}
        <span className="relative">
          <span
            className="block text-2xl font-bold leading-none md:text-3xl"
            style={{ color: UNLIT, textShadow: "none" }}
          >
            <TubeLettering word="NO" tracking="0.3em" />
          </span>
          <span
            className="absolute inset-0 block text-2xl font-bold leading-none md:text-3xl"
            style={{ ...litText(NEON.red), opacity: noBrightness }}
          >
            <TubeLettering word="NO" tracking="0.3em" />
          </span>
        </span>

        <span className="flex text-xl font-semibold uppercase leading-none md:text-2xl">
          <TubeLettering word="AVAILABILITY" tracking="0.18em" />
        </span>
      </div>
    </div>
  );
}
