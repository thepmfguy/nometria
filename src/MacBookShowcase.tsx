import React, { useRef, useMemo } from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  spring,
  Video,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

// ── MacBook 3D Scene (body only — screen content via CSS overlay) ──
const MacBookBody: React.FC<{
  rotX: number;
  rotY: number;
  posY: number;
  lidAngle: number;
}> = ({ rotX, rotY, posY, lidAngle }) => {
  const groupRef = useRef<THREE.Group>(null);

  // ── Materials ──
  const aluminumBody = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4d4d6",
        metalness: 0.7,
        roughness: 0.25,
      }),
    [],
  );

  const aluminumDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2c2c2e",
        metalness: 0.85,
        roughness: 0.25,
      }),
    [],
  );

  const bezelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0a0a0a",
        metalness: 0.1,
        roughness: 0.9,
      }),
    [],
  );

  const keyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a2a2c",
        metalness: 0.2,
        roughness: 0.7,
      }),
    [],
  );

  const screenGlow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#e8eaed",
      }),
    [],
  );

  // ── Dimensions ──
  const W = 7.4;
  const baseD = 2.8;
  const baseH = 0.14;
  const lidW = W;
  const lidH = 5.2;
  const lidT = 0.08;
  const screenW = 7.2;
  const screenH = 4.5;
  const bezelW = lidW * 0.97;
  const bezelH = lidH * 0.96;

  const lidRad = (lidAngle * Math.PI) / 180;

  return (
    <>
      {/* Lighting — bright to show silver aluminum */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 10, 6]} intensity={1.8} />
      <directionalLight position={[-4, 6, -3]} intensity={0.8} />
      <directionalLight position={[0, -2, 8]} intensity={0.6} />
      <pointLight position={[0, 5, 8]} intensity={0.8} color="#fff" />

      {/* Main group */}
      <group
        ref={groupRef}
        rotation={[
          (rotX * Math.PI) / 180,
          (rotY * Math.PI) / 180,
          0,
        ]}
        position={[0, posY, 0]}
      >
        {/* ═══ BASE ═══ */}
        <group position={[0, baseH / 2, 0]}>
          {/* Main body — slightly rounded using two layers */}
          <mesh material={aluminumBody} castShadow receiveShadow>
            <boxGeometry args={[W - 0.3, baseH, baseD]} />
          </mesh>

          {/* Top surface accent */}
          <mesh position={[0, baseH / 2 + 0.001, 0]}>
            <planeGeometry args={[W - 0.4, baseD - 0.1]} />
            <meshStandardMaterial
              color="#c0c0c2"
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>

          {/* Keyboard keys */}
          {(() => {
            const keys: React.ReactNode[] = [];
            const kbW = 6.2;
            const kbD = 2.4;
            const rows = 6;
            const cols = 14;
            const kw = kbW / cols - 0.04;
            const kd = kbD / rows - 0.04;
            const startX = -kbW / 2;
            const startZ = -baseD / 2 + 0.55;

            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                if (r === rows - 1 && c >= 4 && c <= 9) continue;
                keys.push(
                  <mesh
                    key={`k-${r}-${c}`}
                    position={[
                      startX + c * (kbW / cols) + kw / 2,
                      baseH / 2 + 0.01,
                      startZ + r * (kbD / rows) + kd / 2,
                    ]}
                    material={keyMat}
                  >
                    <boxGeometry args={[kw, 0.018, kd]} />
                  </mesh>,
                );
              }
            }

            // Spacebar
            const spaceW = (kbW / cols) * 6 - 0.04;
            keys.push(
              <mesh
                key="spacebar"
                position={[
                  0,
                  baseH / 2 + 0.01,
                  startZ + (rows - 1) * (kbD / rows) + kd / 2,
                ]}
                material={keyMat}
              >
                <boxGeometry args={[spaceW, 0.018, kd]} />
              </mesh>,
            );

            return keys;
          })()}

          {/* Trackpad */}
          <mesh position={[0, baseH / 2 + 0.006, baseD / 2 - 1.2]}>
            <boxGeometry args={[2.8, 0.01, 1.7]} />
            <meshStandardMaterial
              color="#bbbbbe"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Speaker grilles */}
          {[-1, 1].map((side) => (
            <mesh
              key={`spk-${side}`}
              position={[side * 3.4, baseH / 2 + 0.003, -0.8]}
            >
              <boxGeometry args={[0.5, 0.005, 2.0]} />
              <meshStandardMaterial
                color="#888"
                metalness={0.5}
                roughness={0.5}
              />
            </mesh>
          ))}
        </group>

        {/* ═══ HINGE ═══ */}
        <mesh position={[0, baseH + 0.02, -baseD / 2]}>
          <boxGeometry args={[W * 0.95, 0.06, 0.12]} />
          <meshStandardMaterial
            color="#666"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>

        {/* ═══ LID — pivots from hinge ═══ */}
        <group position={[0, baseH + 0.04, -baseD / 2]}>
          <group rotation={[lidRad, 0, 0]}>
            {/* Lid back panel (aluminum) */}
            <mesh
              position={[0, lidH / 2, -lidT / 2]}
              material={aluminumBody}
              castShadow
            >
              <boxGeometry args={[lidW, lidH, lidT]} />
            </mesh>

            {/* Apple logo area (subtle) */}
            <mesh position={[0, lidH / 2, -lidT - 0.001]}>
              <circleGeometry args={[0.35, 32]} />
              <meshStandardMaterial
                color="#c5c5c8"
                metalness={0.95}
                roughness={0.1}
              />
            </mesh>

            {/* Bezel (black frame on inner face) */}
            <mesh position={[0, lidH / 2, lidT / 2 + 0.001]}>
              <planeGeometry args={[bezelW, bezelH]} />
              <primitive object={bezelMat} attach="material" />
            </mesh>

            {/* Screen — glowing placeholder (video overlaid via CSS) */}
            <mesh position={[0, lidH / 2, lidT / 2 + 0.003]}>
              <planeGeometry args={[screenW, screenH]} />
              <primitive object={screenGlow} attach="material" />
            </mesh>

            {/* Notch */}
            <mesh position={[0, lidH - 0.15, lidT / 2 + 0.002]}>
              <boxGeometry args={[0.9, 0.12, 0.01]} />
              <meshBasicMaterial color="#0a0a0a" />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
};

// ── Main composition ────────────────────────────────────────────
export const MacBookShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ═══════════════════════════════════════════════════════════════
  // TIMING — 540 frames / 18 seconds at 30fps
  //
  // PHASE 1 (f0–60)    : Laptop rises, lid opens
  // PHASE 2 (f60–110)  : Lid fully open, screen powers on
  // PHASE 3 (f110–510) : Website video plays
  // PHASE 4 (f510–540) : Fade out
  // ═══════════════════════════════════════════════════════════════

  // ── Entry slide up ──
  const entrySpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 45, mass: 1.0 },
  });
  const posY = interpolate(entrySpring, [0, 1], [-4, 0]);
  const entryOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Camera rotation ──
  // Gentle angle — mostly front-on, slight top-down, minimal Y rotation
  const rotX = interpolate(frame, [0, 60, 120], [-18, -12, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotY = interpolate(frame, [0, 60, 120], [6, 3, 2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Breathing
  const bx = frame > 130 ? Math.sin((frame / fps) * Math.PI * 0.1) * 0.3 : 0;
  const by = frame > 130 ? Math.cos((frame / fps) * Math.PI * 0.08) * 0.2 : 0;

  // ── Lid opening — 5° (nearly closed) → 110° (natural angle) ──
  const lidProgress = interpolate(frame, [10, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const lidAngle = interpolate(lidProgress, [0, 1], [5, 110]);

  // ── Screen on ──
  const screenOpacity = interpolate(frame, [80, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  // ── Fade out ──
  const fadeOut = interpolate(frame, [510, 538], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      {/* Dotted canvas background */}
      <AbsoluteFill
        style={{
          backgroundColor: "#f0f1f5",
          backgroundImage:
            "radial-gradient(circle, #ccc 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Floor gradient */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "35%",
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(190,190,200,0.3) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Three.js MacBook body */}
      <AbsoluteFill style={{ opacity: fadeOut * entryOpacity }}>
        <ThreeCanvas
          orthographic={false}
          width={1920}
          height={1080}
          camera={{
            position: [0, 4.5, 14],
            fov: 30,
            near: 0.1,
            far: 100,
          }}
          style={{ width: 1920, height: 1080 }}
        >
          <MacBookBody
            rotX={rotX + bx}
            rotY={rotY + by}
            posY={posY}
            lidAngle={lidAngle}
          />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Video overlay on screen — positioned to match 3D screen
          This is invisible until the screen "powers on" */}
      {screenOpacity > 0 && (
        <AbsoluteFill
          style={{
            opacity: fadeOut * entryOpacity * screenOpacity,
            pointerEvents: "none",
          }}
        >
          {/* The video is placed via CSS perspective to roughly match
              the Three.js screen position. This is the practical
              approach since Three.js video textures timeout on render. */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 820,
              height: 512,
              marginLeft: -410 + 25, // offset to match 3D screen center
              marginTop: -320, // offset to match 3D screen center
              perspective: 1600,
              perspectiveOrigin: "50% 42%",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                transform: `
                  rotateX(${interpolate(frame, [0, 60, 120], [-4, -2, -1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}deg)
                  rotateY(${interpolate(frame, [0, 60, 120], [3, 1.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}deg)
                `,
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <Video
                src={staticFile("Nometria.mov")}
                startFrom={0}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
