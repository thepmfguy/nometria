import React from "react";
import {
  AbsoluteFill,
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

// ── Logo SVG — clean, no filters ────────────────────────────────
const NometriaLogo: React.FC<{ color: string; size: number }> = ({
  color,
  size,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M16 9L23 13V19L16 23L9 19V13L16 9Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 16L23 12"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 16V23"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 16L9 12"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ── Main outro composition ──────────────────────────────────────
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ═══════════════════════════════════════════════════════════════
  // TIMING — 180 frames / 6 seconds at 30fps
  //
  // PHASE 1 (f0–25)   : Logo spins in + pops, name slides in
  // HOLD    (f25–120) : Gentle ambient breathing, soft glow pulse
  // PHASE 2 (f120–175): Fade to BLACK
  // ═══════════════════════════════════════════════════════════════

  // ── Very slow ambient breathing ──
  const breathe = Math.sin((frame / fps) * Math.PI * 0.35);
  const breathe2 = Math.cos((frame / fps) * Math.PI * 0.25);

  // ── Logo entrance: spin in then overshoot pop ──
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 8, stiffness: 100, mass: 0.65, overshootClamping: false },
  });
  const logoRotate = interpolate(logoSpring, [0, 1], [-180, 0]);

  // Pop: after spin settles, a snappy scale overshoot
  const popSpring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 7, stiffness: 280, mass: 0.35, overshootClamping: false },
  });
  // Before pop: scale grows during spin, then pops past 1.0 and settles
  let logoScale: number;
  if (frame < 16) {
    logoScale = interpolate(logoSpring, [0, 1], [0.3, 0.88]);
  } else {
    logoScale = 0.88 + popSpring * 0.12;
  }

  // ── Soft glow behind logo — radial gradient div, no drop-shadow ──
  const glowOpacity = interpolate(
    frame,
    [0, 12, 22, 40, 120],
    [0, 0.15, 0.6, 0.35, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const glowScale = interpolate(frame, [0, 12, 22, 40], [0.5, 0.8, 1.15, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Gentle glow breathing during hold
  const glowBreathe =
    frame > 30 ? Math.sin((frame / fps) * Math.PI * 0.6) * 0.04 : 0;

  // ── Brand name entrance: slides from right ──
  const nameSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 11, stiffness: 140, mass: 0.5 },
  });
  const nameX = interpolate(nameSpring, [0, 1], [60, 0]);

  // ── FADE TO BLACK ──
  const blackOverlay = interpolate(frame, [120, 175], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // ── Subtle content drift upward during fade-out ──
  const exitDrift = interpolate(frame, [120, 175], [0, -15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill>
      {/* ── Base: cool sky gradient filling entire frame ── */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(
            to bottom,
            ${C.deepBlue} 0%,
            ${C.mediumBlue} 30%,
            ${C.skyBlue} 55%,
            ${C.white} 100%
          )`,
        }}
      />

      {/* ── Sunshine glow — from bottom, full width ── */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse 300% ${62 + breathe * 1.5}% at 50% ${102 + breathe2 * 0.8}%,
              ${C.warmOrange} 0%,
              ${C.lightOrange} 18%,
              ${C.peach} 36%,
              ${C.white}cc 55%,
              transparent 75%
            )
          `,
        }}
      />

      {/* Warm intensifier at bottom */}
      <AbsoluteFill
        style={{
          opacity: 0.4 + breathe2 * 0.04,
          background: `
            radial-gradient(
              ellipse 200% ${35 + breathe * 1}% at 50% ${105 + breathe2 * 0.5}%,
              ${C.warmOrange}aa 0%,
              ${C.lightOrange}66 25%,
              ${C.peach}33 50%,
              transparent 70%
            )
          `,
        }}
      />

      {/* Lavender wash — top right */}
      <AbsoluteFill
        style={{
          opacity: 0.25 + breathe2 * 0.03,
          background: `radial-gradient(
            ellipse 50% 40% at ${85 + breathe * 0.5}% ${5 + breathe2 * 0.8}%,
            ${C.lavender}88 0%, transparent 70%
          )`,
        }}
      />

      {/* Lavender wash — top left */}
      <AbsoluteFill
        style={{
          opacity: 0.15 + breathe * 0.02,
          background: `radial-gradient(
            ellipse 40% 45% at ${12 - breathe * 0.5}% ${10 + breathe2 * 0.8}%,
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
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateY(${exitDrift}px)`,
          }}
        >
          {/* Logo container with soft ambient glow behind it */}
          <div
            style={{
              position: "relative",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Soft warm glow — radial gradient behind logo, no shadow */}
            <div
              style={{
                position: "absolute",
                width: 260,
                height: 260,
                borderRadius: "50%",
                background: `radial-gradient(
                  circle,
                  ${C.peach}88 0%,
                  ${C.lightOrange}44 30%,
                  ${C.warmOrange}18 55%,
                  transparent 75%
                )`,
                opacity: glowOpacity + glowBreathe,
                transform: `scale(${glowScale})`,
                pointerEvents: "none",
              }}
            />
            {/* Logo */}
            <div
              style={{
                transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
              }}
            >
              <NometriaLogo color={C.dark} size={130} />
            </div>
          </div>

          {/* Brand name */}
          <div
            style={{
              transform: `translateX(${nameX}px)`,
              opacity: nameSpring,
              marginLeft: 20,
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: 86,
                fontWeight: 300,
                letterSpacing: "-0.025em",
                color: C.dark,
                display: "inline-block",
              }}
            >
              Nometria
            </span>
          </div>
        </div>
      </AbsoluteFill>

      {/* ── Black overlay — fades IN for fade-to-black ── */}
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          opacity: blackOverlay,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
