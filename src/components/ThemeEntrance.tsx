"use client";

import { useEffect, useState } from "react";

const BIT_STREAMS = [
  "01001101 01001111 01010010 01000101",
  "01010100 01001000 01000001 01001110",
  "01010011 01000011 01001001 01000101",
  "01001110 01000011 01000101 00101110",
];

/**
 * Monochrome terminal entrance animation matching the pitch-black theme.
 * Plays briefly on first visit per session (and can be skipped by click/key).
 */
export function ThemeEntrance() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [bitIdx, setBitIdx] = useState(0);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("vrl-theme-intro-seen") === "1") {
        return;
      }
      sessionStorage.setItem("vrl-theme-intro-seen", "1");
    } catch {
      // Ignore storage errors in private contexts
    }

    setVisible(true);

    const bitTimer = window.setInterval(() => {
      setBitIdx((i) => (i + 1) % BIT_STREAMS.length);
    }, 180);

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1050);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1700);

    const dismiss = () => {
      setExiting(true);
      window.setTimeout(() => setVisible(false), 450);
    };

    window.addEventListener("keydown", dismiss, { once: true });

    return () => {
      window.clearInterval(bitTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`te-overlay ${exiting ? "te-exit" : ""}`}
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => setVisible(false), 450);
      }}
      role="presentation"
      aria-hidden="true"
    >
      <div className="te-slit" />
      <div className="te-title">
        MORE THAN DATA<span className="cursor-blink">_</span>
      </div>
      <div className="te-bits">{BIT_STREAMS[bitIdx]}</div>
      <span className="te-skip">Click or press any key</span>
    </div>
  );
}
