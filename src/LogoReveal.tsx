import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  spring,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily } = loadFont("normal", [300, 400, 500, 600]);

// ── Nometria brand palette ──────────────────────────────────────
const C = {
  warmOrange: "#ff8c42",
  lightOrange: "#ffaa6b",
  peach: "#ffd4b0",
  skyBlue: "#c8e8f5",
  mediumBlue: "#93cbe4",
  deepBlue: "#5aafd6",
  lavender: "#d4c4f0",
  lightLavender: "#e8d5ff",
  dark: "#111827",
  white: "#ffffff",
};

// ── Logo SVG with per-path stagger draw ─────────────────────────
const NometriaLogo: React.FC<{
  color: string;
  progress: number;
  size: number;
}> = ({ color, progress, size }) => {
  const paths = [
    { d: "M16 9L23 13V19L16 23L9 19V13L16 9Z", len: 56, start: 0, end: 0.5 },
    { d: "M16 16L23 12", len: 9, start: 0.25, end: 0.65 },
    { d: "M16 16V23", len: 7, start: 0.35, end: 0.75 },
    { d: "M16 16L9 12", len: 9, start: 0.45, end: 0.85 },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {paths.map((p, i) => {
        const draw = interpolate(progress, [p.start, p.end], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <path
            key={i}
            d={p.d}
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={p.len}
            strokeDashoffset={p.len * (1 - draw)}
            opacity={draw > 0 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
};

// ── Main composition ────────────────────────────────────────────
export const LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ═══════════════════════════════════════════════════════════════
  // TIMING — 180 frames / 6 seconds at 30fps
  //
  // No black intro — gradient is visible from frame 0.
  //
  // PHASE 1  (f0–10)    : Gradient settles in (already visible)
  // PHASE 2  (f10–48)   : Logo strokes draw on
  // PHASE 3  (f48–65)   : Logo POPS — snappy overshoot on the logo itself
  // PHASE 4  (f65–95)   : "Nometria" punches in with spring
  // PHASE 5  (f95–125)  : Tagline cuts in
  // HOLD     (f125–180) : Breathe + subtle gradient drift
  // ═══════════════════════════════════════════════════════════════

  // ── Gradient — breathing, living background ──
  // Slow sine-wave breathing cycle (~3s period)
  const breathe = Math.sin((frame / fps) * Math.PI * 0.7);  // -1 → 1
  const breathe2 = Math.sin((frame / fps) * Math.PI * 0.5); // slower secondary

  // Sunrise arc position: drifts up slowly + breathes
  const gradY = 114 + breathe * 3 - (frame / 180) * 6;
  // Sunrise arc width: pulses gently
  const gradScale = 122 + breathe2 * 4 + (frame / 180) * 4;

  // ── Logo draw ──
  const logoDrawProgress = interpolate(frame, [10, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Logo POP — overshoot spring on the logo itself ──
  // Before pop: logo is at 0.9 scale during draw phase
  // At pop: snaps up to ~1.15 then bounces back to 1.0
  const popSpring = spring({
    frame: Math.max(0, frame - 46),
    fps,
    config: {
      damping: 7,
      stiffness: 280,
      mass: 0.35,
      overshootClamping: false,
    },
  });

  // Logo enters from small, grows during draw, then pops
  const logoEntrance = interpolate(frame, [8, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  let logoScale: number;
  if (frame < 46) {
    // During draw: 0 → 0.88, growing gently
    const drawGrow = interpolate(frame, [8, 46], [0.82, 0.9], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    });
    logoScale = logoEntrance * drawGrow;
  } else {
    // Pop: spring from 0.9 → overshoots past 1.0 → settles at 1.0
    logoScale = 0.9 + popSpring * 0.1;
  }

  const logoOpacity = interpolate(frame, [8, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Separator line ──
  const lineProgress = interpolate(frame, [54, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── Brand name ──
  const brandName = "Nometria";
  const nameVisible = frame >= 65;
  const nameSpring = spring({
    frame: Math.max(0, frame - 65),
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.45, overshootClamping: false },
  });
  const nameY = interpolate(nameSpring, [0, 1], [24, 0]);
  const nameScale = 0.92 + nameSpring * 0.08;

  // Per-letter fast stagger
  const letterReveal = (i: number) => {
    if (!nameVisible) return 0;
    const start = 65 + i * 1.2;
    return interpolate(frame, [start, start + 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  // ── Tagline ──
  const tagVisible = frame >= 98;
  const tagSpring = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.4 },
  });
  const tagY = interpolate(tagSpring, [0, 1], [10, 0]);

  // ── Subtle warm glow behind logo (no ring, just soft radial) ──
  const glowOpacity = interpolate(frame, [44, 52, 70, 120], [0, 0.5, 0.3, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowScale = interpolate(frame, [44, 56], [0.8, 1.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      {/* Audio */}
      <Audio src={staticFile("sfx.wav")} volume={0.7} />

      {/* ── Breathing gradient background ── */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse ${gradScale}% ${72 + breathe * 2}% at 50% ${gradY}%,
              ${C.warmOrange} 0%,
              ${C.lightOrange} 12%,
              ${C.peach} 24%,
              ${C.white} 40%,
              ${C.skyBlue} 56%,
              ${C.mediumBlue} 72%,
              ${C.deepBlue} 90%
            )
          `,
        }}
      />

      {/* Warm sunrise glow layer — breathes independently for depth */}
      <AbsoluteFill
        style={{
          opacity: 0.35 + breathe2 * 0.1,
          background: `
            radial-gradient(
              ellipse ${90 + breathe * 6}% ${45 + breathe2 * 4}% at 50% ${108 + breathe2 * 2}%,
              ${C.warmOrange}88 0%,
              ${C.lightOrange}55 30%,
              ${C.peach}33 55%,
              transparent 80%
            )
          `,
        }}
      />

      {/* Sky blue breathing wash — top center */}
      <AbsoluteFill
        style={{
          opacity: 0.15 + breathe * 0.05,
          background: `
            radial-gradient(
              ellipse ${65 + breathe2 * 5}% ${50 + breathe * 3}% at ${50 + breathe * 2}% ${10 + breathe2 * 3}%,
              ${C.deepBlue}44 0%,
              ${C.mediumBlue}22 40%,
              transparent 70%
            )
          `,
        }}
      />

      {/* Lavender wash — top right, drifts */}
      <AbsoluteFill
        style={{
          opacity: 0.3 + breathe2 * 0.08,
          background: `radial-gradient(
            ellipse ${44 + breathe * 3}% ${38 + breathe2 * 3}% at ${87 + breathe * 1.5}% ${3 + breathe2 * 2}%,
            ${C.lavender}99 0%, transparent 70%
          )`,
        }}
      />

      {/* Lavender wash — top left, drifts opposite */}
      <AbsoluteFill
        style={{
          opacity: 0.18 + breathe * 0.06,
          background: `radial-gradient(
            ellipse ${34 + breathe2 * 3}% ${42 + breathe * 3}% at ${9 - breathe * 1.5}% ${14 + breathe2 * 2}%,
            ${C.lightLavender}55 0%, transparent 60%
          )`,
        }}
      />

      {/* ── Content ── */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          fontFamily,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Soft warm glow behind logo */}
          <div
            style={{
              position: "absolute",
              top: -50,
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${C.peach}66 0%, ${C.lightOrange}22 40%, transparent 70%)`,
              opacity: glowOpacity,
              transform: `scale(${glowScale})`,
              pointerEvents: "none",
            }}
          />

          {/* Logo — the pop is ON the logo scale itself */}
          <div
            style={{
              opacity: logoOpacity,
              transform: `scale(${logoScale})`,
              marginBottom: 24,
            }}
          >
            <NometriaLogo
              color={C.dark}
              progress={logoDrawProgress}
              size={170}
            />
          </div>

          {/* Thin separator */}
          <div
            style={{
              width: lineProgress * 80,
              height: 1.5,
              backgroundColor: C.dark,
              opacity: lineProgress * 0.22,
              marginBottom: 24,
              borderRadius: 1,
            }}
          />

          {/* Brand name */}
          <div
            style={{
              opacity: nameVisible ? 1 : 0,
              transform: `translateY(${nameY}px) scale(${nameScale})`,
              display: "flex",
              flexDirection: "row",
              alignItems: "baseline",
            }}
          >
            {brandName.split("").map((letter, i) => (
              <span
                key={i}
                style={{
                  fontSize: 76,
                  fontWeight: 300,
                  letterSpacing: "-0.035em",
                  color: C.dark,
                  opacity: letterReveal(i),
                  display: "inline-block",
                }}
              >
                {letter}
              </span>
            ))}
          </div>

          {/* Tagline — bigger + more confident */}
          <div
            style={{
              opacity: tagVisible ? tagSpring : 0,
              transform: `translateY(${tagY}px)`,
              marginTop: 20,
            }}
          >
            <span
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: C.dark,
                letterSpacing: "0.2em",
                textTransform: "uppercase" as const,
                opacity: 0.5,
              }}
            >
              Own Your App Code & Infrastructure
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
