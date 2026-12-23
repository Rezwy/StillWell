"use client";

import { useEffect, useRef } from "react";

interface RippleDrop {
  x: number;
  z: number;
  born: number;
  strength: number;
}

interface CausticMote {
  x: number;
  y: number;
  z: number;
  speed: number;
  radius: number;
  hue: "terracotta" | "teal";
  phase: number;
}

/**
 * Interactive 3D perspective sculptural "Still Well" wave & ring field for the landing hero.
 *
 * Inspired by React Bits 3D backgrounds & Scrolltide hero visuals, tailored to StillWell's
 * light-mode editorial palette (warm alabaster, terracotta droplet accents, still-water teal):
 * - True 3D perspective camera projection with smooth pointer-driven parallax tilt
 * - Shaded 3D heightfield wave ribbons + crisp topographic isolines
 * - Floating 3D concentric well torus rings suspended in depth
 * - Autonomous water-drop wave impulses + real-time cursor 3D ripple interaction
 * - Automatic IntersectionObserver pause when off-screen & `prefers-reduced-motion` support
 */
export function HeroWater3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;

    // Smooth camera & cursor targets in normalized [-1, 1] space
    let pointerX = 0.28;
    let pointerY = -0.08;
    let smoothX = 0.28;
    let smoothY = -0.08;
    let lastPointerRipple = 0;

    const drops: RippleDrop[] = [
      { x: 0.0, z: 0.0, born: -1.2, strength: 1.0 },
      { x: -1.4, z: 0.8, born: -3.4, strength: 0.7 },
    ];
    let nextAutoDrop = 1.8;

    // Floating 3D light motes rising gently above the well basin
    const motes: CausticMote[] = Array.from({ length: 22 }, (_, i) => ({
      x: ((i * 73) % 100) / 12.5 - 4.0,
      y: (((i * 41) % 100) / 100) * 2.2 + 0.15,
      z: ((i * 59) % 100) / 12.5 - 4.0,
      speed: 0.18 + (i % 5) * 0.05,
      radius: 1.6 + (i % 3) * 0.9,
      hue: i % 3 === 0 ? "terracotta" : "teal",
      phase: i * 0.7,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(360, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerX = nx;
      pointerY = ny;

      const now = performance.now() / 1000;
      if (!reducedMotion && now - lastPointerRipple > 0.28) {
        lastPointerRipple = now;
        // Map screen pointer approximately onto the 3D well plane centered on the right
        const worldX = (nx - 0.32) * 4.8;
        const worldZ = ny * 3.8;
        if (Math.hypot(worldX, worldZ) < 5.6) {
          drops.push({
            x: worldX,
            z: worldZ,
            born: now,
            strength: 0.72,
          });
          if (drops.length > 7) drops.shift();
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    // 3D Grid parameters (centered around the right side of the hero)
    const COLS = 38;
    const ROWS = 30;
    const SPAN_X = 9.2;
    const SPAN_Z = 7.6;

    const evalHeight = (wx: number, wz: number, t: number): number => {
      const rCenter = Math.hypot(wx, wz);
      // Base calm breathing standing wave of the "still well"
      let h =
        Math.sin(rCenter * 2.15 - t * 1.65) *
        0.28 *
        Math.exp(-rCenter * 0.26);

      // Gentle cross-swell for organic 3D liquid volume
      h +=
        Math.cos(wx * 0.85 + t * 0.75) *
        Math.sin(wz * 0.9 - t * 0.6) *
        0.12;

      // Subtle central well depression
      h -= 0.32 * Math.exp(-rCenter * rCenter * 0.42);

      // Active expanding 3D droplet shockwaves
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const age = t - d.born;
        if (age < 0 || age > 5.5) continue;
        const dist = Math.hypot(wx - d.x, wz - d.z);
        const waveFront = age * 2.25;
        const envelope =
          Math.exp(-Math.pow(dist - waveFront, 2) * 1.45) *
          Math.exp(-age * 0.55);
        h +=
          Math.sin((dist - waveFront) * 4.2) *
          0.36 *
          d.strength *
          envelope;
      }
      return h;
    };

    const renderFrame = (nowMs: number) => {
      if (!isVisible) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const t = reducedMotion ? 1.4 : nowMs / 1000;

      // Spawn periodic autonomous droplet into the 3D well
      if (!reducedMotion && t > nextAutoDrop) {
        nextAutoDrop = t + 2.6 + Math.sin(t) * 0.6;
        const angle = t * 1.7;
        const rad = (Math.sin(t * 2.3) * 0.5 + 0.5) * 1.8;
        drops.push({
          x: Math.cos(angle) * rad,
          z: Math.sin(angle) * rad,
          born: t,
          strength: 0.95,
        });
        if (drops.length > 7) drops.shift();
      }

      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Anchor the 3D well focal point on the right half on desktop, tucked lower on mobile so copy stays ultra-legible
      const anchorX = width >= 900 ? width * 0.69 : width * 0.54;
      const anchorY = width >= 900 ? height * 0.54 : height * 0.8;
      const fov = Math.min(width, height * 1.45) * 0.92;

      // Camera rotation angles responding to pointer parallax
      const pitch = 0.62 + smoothY * 0.09; // ~35.5 deg俯视 3D tilt
      const yaw = -0.32 + smoothX * 0.14;
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const camDist = 9.4;

      const project3D = (wx: number, wy: number, wz: number) => {
        // Rotate around Y (yaw)
        const rx = wx * cosYaw - wz * sinYaw;
        const rz = wx * sinYaw + wz * cosYaw;
        // Rotate around X (pitch)
        const ry = wy * cosPitch - rz * sinPitch;
        const cz = wy * sinPitch + rz * cosPitch + camDist;
        const scale = fov / Math.max(1.2, cz);
        return {
          sx: anchorX + rx * scale,
          sy: anchorY - ry * scale,
          cz,
          scale,
        };
      };

      // Soft ambient 3D light glow beneath the well
      const ambientGrad = ctx.createRadialGradient(
        anchorX,
        anchorY - 12,
        12,
        anchorX,
        anchorY,
        Math.max(width * 0.44, 280),
      );
      ambientGrad.addColorStop(0, "rgba(194, 65, 12, 0.10)");
      ambientGrad.addColorStop(0.38, "rgba(13, 148, 136, 0.08)");
      ambientGrad.addColorStop(0.75, "rgba(245, 245, 244, 0.35)");
      ambientGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = ambientGrad;
      ctx.fillRect(0, 0, width, height);

      // Precompute projected 3D vertices & heights
      const grid: Array<
        Array<{ sx: number; sy: number; cz: number; h: number; r: number }>
      > = [];

      for (let rz = 0; rz < ROWS; rz++) {
        const rowArr: Array<{
          sx: number;
          sy: number;
          cz: number;
          h: number;
          r: number;
        }> = [];
        const wz = (rz / (ROWS - 1) - 0.5) * SPAN_Z;
        for (let cx = 0; cx < COLS; cx++) {
          const wx = (cx / (COLS - 1) - 0.5) * SPAN_X;
          const h = evalHeight(wx, wz, t);
          const p = project3D(wx, h, wz);
          rowArr.push({
            sx: p.sx,
            sy: p.sy,
            cz: p.cz,
            h,
            r: Math.hypot(wx, wz),
          });
        }
        grid.push(rowArr);
      }

      // 1. Render back-to-front shaded 3D surface facets (gives unmistakable 3D volume!)
      for (let rz = ROWS - 2; rz >= 0; rz--) {
        for (let cx = 0; cx < COLS - 1; cx++) {
          const p00 = grid[rz][cx];
          const p10 = grid[rz][cx + 1];
          const p11 = grid[rz + 1][cx + 1];
          const p01 = grid[rz + 1][cx];

          const edgeFade = Math.max(
            0,
            1 - Math.max(p00.r, p11.r) / (SPAN_X * 0.52),
          );
          if (edgeFade <= 0.02) continue;

          // Approximate surface normal slope for directional lighting
          const slopeX = p10.h - p00.h;
          const slopeZ = p01.h - p00.h;
          const light = slopeX * 1.45 - slopeZ * 1.15;
          const avgH = (p00.h + p10.h + p11.h + p01.h) * 0.25;

          ctx.beginPath();
          ctx.moveTo(p00.sx, p00.sy);
          ctx.lineTo(p10.sx, p10.sy);
          ctx.lineTo(p11.sx, p11.sy);
          ctx.lineTo(p01.sx, p01.sy);
          ctx.closePath();

          if (light > 0.035) {
            // Warm terracotta specular highlight on sun-facing wave crests
            const alpha = Math.min(0.22, (0.04 + light * 0.42) * edgeFade);
            ctx.fillStyle = `rgba(194, 65, 12, ${alpha.toFixed(3)})`;
          } else if (avgH < -0.06) {
            // Still-water teal depth tint inside wave troughs & central basin
            const alpha = Math.min(
              0.2,
              (0.045 + Math.abs(avgH) * 0.28) * edgeFade,
            );
            ctx.fillStyle = `rgba(13, 148, 136, ${alpha.toFixed(3)})`;
          } else {
            const alpha = Math.min(0.11, 0.05 * edgeFade);
            ctx.fillStyle = `rgba(214, 211, 209, ${alpha.toFixed(3)})`;
          }
          ctx.fill();
        }
      }

      // 2. Render crisp 3D longitudinal & latitudinal contour lines
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let rz = 0; rz < ROWS; rz++) {
        ctx.beginPath();
        let started = false;
        for (let cx = 0; cx < COLS; cx++) {
          const pt = grid[rz][cx];
          if (pt.r > SPAN_X * 0.52) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(pt.sx, pt.sy);
            started = true;
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
        const depthAlpha = 0.14 + (1 - rz / ROWS) * 0.22;
        ctx.strokeStyle =
          rz % 4 === 0
            ? `rgba(13, 148, 136, ${(depthAlpha * 0.95).toFixed(3)})`
            : `rgba(120, 113, 108, ${(depthAlpha * 0.62).toFixed(3)})`;
        ctx.lineWidth = rz % 4 === 0 ? 1.15 : 0.7;
        ctx.stroke();
      }

      for (let cx = 0; cx < COLS; cx += 2) {
        ctx.beginPath();
        let started = false;
        for (let rz = 0; rz < ROWS; rz++) {
          const pt = grid[rz][cx];
          if (pt.r > SPAN_X * 0.52) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(pt.sx, pt.sy);
            started = true;
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
        ctx.strokeStyle = "rgba(168, 162, 158, 0.17)";
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }

      // 3. Floating 3D orbital "shielded rings" hovering above the well basin
      const rings = [
        {
          radius: 1.35,
          y: 0.62 + Math.sin(t * 1.2) * 0.08,
          tiltX: 0.16 * Math.sin(t * 0.7),
          color: "rgba(194, 65, 12, 0.34)",
          width: 1.5,
          dash: [],
        },
        {
          radius: 2.35,
          y: 0.34 + Math.cos(t * 0.95) * 0.07,
          tiltX: -0.12 * Math.cos(t * 0.55),
          color: "rgba(13, 148, 136, 0.30)",
          width: 1.25,
          dash: [6, 6],
        },
        {
          radius: 3.35,
          y: 0.12 + Math.sin(t * 0.8 + 1.2) * 0.05,
          tiltX: 0.08 * Math.sin(t * 0.45),
          color: "rgba(28, 25, 23, 0.14)",
          width: 1.0,
          dash: [],
        },
      ];

      for (const ring of rings) {
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash(ring.dash);
        const SEGMENTS = 72;
        for (let s = 0; s <= SEGMENTS; s++) {
          const theta = (s / SEGMENTS) * Math.PI * 2 + t * 0.18;
          const wx = Math.cos(theta) * ring.radius;
          const wz = Math.sin(theta) * ring.radius;
          const wy = ring.y + wx * ring.tiltX;
          const p = project3D(wx, wy, wz);
          if (s === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Suspended 3D Terracotta Droplet prism hovering above the center of the well
      const dropBob = 1.18 + Math.sin(t * 1.9) * 0.11;
      const dropCenter = project3D(0, dropBob, 0);
      const dropRadius = Math.max(10, 15 * (dropCenter.scale / 95));

      // Soft halo around floating 3D droplet
      const halo = ctx.createRadialGradient(
        dropCenter.sx,
        dropCenter.sy,
        1,
        dropCenter.sx,
        dropCenter.sy,
        dropRadius * 2.8,
      );
      halo.addColorStop(0, "rgba(194, 65, 12, 0.28)");
      halo.addColorStop(1, "rgba(194, 65, 12, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(dropCenter.sx, dropCenter.sy, dropRadius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric 3D teardrop shape with internal specular highlight
      ctx.save();
      ctx.translate(dropCenter.sx, dropCenter.sy);
      const dGrad = ctx.createLinearGradient(
        -dropRadius * 0.6,
        -dropRadius,
        dropRadius * 0.7,
        dropRadius,
      );
      dGrad.addColorStop(0, "#EA580C");
      dGrad.addColorStop(0.55, "#C2410C");
      dGrad.addColorStop(1, "#7C2D12");

      ctx.beginPath();
      ctx.moveTo(0, -dropRadius * 1.25);
      ctx.bezierCurveTo(
        dropRadius * 0.85,
        -dropRadius * 0.2,
        dropRadius * 0.92,
        dropRadius * 0.82,
        0,
        dropRadius * 0.95,
      );
      ctx.bezierCurveTo(
        -dropRadius * 0.92,
        dropRadius * 0.82,
        -dropRadius * 0.85,
        -dropRadius * 0.2,
        0,
        -dropRadius * 1.25,
      );
      ctx.closePath();
      ctx.fillStyle = dGrad;
      ctx.shadowColor = "rgba(194, 65, 12, 0.35)";
      ctx.shadowBlur = 16;
      ctx.fill();

      // Glassy 3D highlight reflection on droplet
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.ellipse(
        -dropRadius * 0.24,
        dropRadius * 0.14,
        dropRadius * 0.16,
        dropRadius * 0.34,
        -0.28,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.fill();
      ctx.restore();

      // 5. Rising 3D caustic light motes
      for (const m of motes) {
        const my = ((m.y + t * m.speed) % 2.5) - 0.1;
        const mx = m.x + Math.sin(t * 0.7 + m.phase) * 0.22;
        const mz = m.z + Math.cos(t * 0.6 + m.phase) * 0.22;
        const p = project3D(mx, my, mz);
        const fade = Math.sin((my / 2.4) * Math.PI);
        if (fade <= 0.05) continue;

        ctx.beginPath();
        ctx.arc(
          p.sx,
          p.sy,
          Math.max(1.1, m.radius * (p.scale / 95)),
          0,
          Math.PI * 2,
        );
        ctx.fillStyle =
          m.hue === "terracotta"
            ? `rgba(194, 65, 12, ${(fade * 0.42).toFixed(3)})`
            : `rgba(13, 148, 136, ${(fade * 0.42).toFixed(3)})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-50 sm:opacity-65 lg:opacity-100"
      />
      {/* Mobile vertical readability veil so hero copy stays crisp over the centered 3D well */}
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.82) 56%, rgba(255,255,255,0.28) 100%)",
        }}
      />
      {/* Desktop editorial readability veil on the left so headline & copy remain ultra-crisp */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.86) 36%, rgba(255,255,255,0.18) 68%, rgba(255,255,255,0.0) 100%)",
        }}
      />
      {/* Top & bottom feathering into pure white canvas */}
      <div
        className="absolute inset-x-0 bottom-0 h-20"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)",
        }}
      />
    </div>
  );
}
