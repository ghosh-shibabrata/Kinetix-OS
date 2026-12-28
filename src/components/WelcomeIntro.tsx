"use client";

import { useEffect, useState } from "react";

export function WelcomeIntro() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPhase("done");
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setPhase("fading");
    }, 1200);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1620);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhase("fading");
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-label="Opening Kinetix OS"
      onClick={() => setPhase("fading")}
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#FAFAFA] px-6 transition-opacity duration-[400ms] ease-out ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        {/* Minimal geometric pulse logo with crisp draw animation */}
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-sm">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="2.75"
              y="2.75"
              width="18.5"
              height="18.5"
              rx="4"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1.4"
            />
            <path
              d="M4 12h4.2l2.1-5.5 3.4 11 2.1-5.5H20"
              stroke="#5EEAD4"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse-draw"
            />
          </svg>
        </div>

        {/* Crisp title */}
        <div className="animate-welcome-up mt-4">
          <h2 className="text-[20px] font-semibold tracking-tight text-zinc-950">
            Kinetix OS
          </h2>
          <p className="mt-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-zinc-500">
            v2.4 Clinical
          </p>
        </div>

        {/* Minimal hairline progress rule */}
        <div className="mt-5 h-[2px] w-36 overflow-hidden rounded-full bg-zinc-200">
          <div className="animate-welcome-bar h-full w-full bg-teal-700" />
        </div>

        {/* Quiet attribution */}
        <p className="animate-welcome-up-delay mt-4 text-[11px] font-medium text-zinc-400">
          Engineered by{" "}
          <span className="text-zinc-600">Tessimo Technology</span>
        </p>
      </div>
    </div>
  );
}
