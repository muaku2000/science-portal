"use client";

import { useEffect, useRef } from "react";

interface HandCell {
  x: number;
  y: number;
  baseAlpha: number;
  distToSlit: number;
  bit: "0" | "1";
  phase: number;
  flipInterval: number;
  lastFlip: number;
}

interface FloatingBit {
  angle: number;
  radius: number;
  speed: number;
  bit: "0" | "1";
  alpha: number;
  size: number;
}

/**
 * Draws a reaching human hand silhouette onto an offscreen canvas and
 * samples it into an array of binary-digit cells for real-time animation.
 */
function buildHandCells(width: number, height: number): HandCell[] {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);

  // Normalized coordinate helpers (0..1)
  const px = (nx: number) => nx * width;
  const py = (ny: number) => ny * height;

  // Helper to draw a smooth tapered limb/finger segment
  const drawFinger = (
    pts: Array<[number, number, number]>,
    alpha = 0.95
  ) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1, r1] = pts[i];
      const [x2, y2, r2] = pts[i + 1];
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = px(x1 + (x2 - x1) * t);
        const y = py(y1 + (y2 - y1) * t);
        const r = (r1 + (r2 - r1) * t) * width;
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // Forearm entering from bottom-left
  drawFinger(
    [
      [-0.06, 0.92, 0.088],
      [0.06, 0.80, 0.080],
      [0.18, 0.67, 0.072],
      [0.31, 0.56, 0.068],
    ],
    0.85
  );

  // Palm / metacarpal mass
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.moveTo(px(0.24), py(0.54));
  ctx.quadraticCurveTo(px(0.38), py(0.42), px(0.55), py(0.41));
  ctx.quadraticCurveTo(px(0.62), py(0.48), px(0.56), py(0.58));
  ctx.quadraticCurveTo(px(0.44), py(0.66), px(0.30), py(0.66));
  ctx.closePath();
  ctx.fill();

  // Index finger (extended reaching toward the glowing vertical slit)
  drawFinger(
    [
      [0.49, 0.43, 0.032],
      [0.60, 0.39, 0.025],
      [0.71, 0.365, 0.020],
      [0.805, 0.355, 0.014],
    ],
    1.0
  );

  // Middle finger (slightly angled below index)
  drawFinger(
    [
      [0.53, 0.47, 0.030],
      [0.63, 0.455, 0.023],
      [0.72, 0.47, 0.019],
      [0.785, 0.495, 0.013],
    ],
    0.92
  );

  // Ring finger (relaxed downward curve)
  drawFinger(
    [
      [0.52, 0.52, 0.027],
      [0.61, 0.545, 0.021],
      [0.68, 0.585, 0.017],
      [0.725, 0.625, 0.012],
    ],
    0.84
  );

  // Pinky finger (gentle lower curve)
  drawFinger(
    [
      [0.48, 0.57, 0.024],
      [0.55, 0.615, 0.018],
      [0.605, 0.66, 0.014],
      [0.64, 0.695, 0.010],
    ],
    0.76
  );

  // Thumb (reaching slightly downward-left from palm)
  drawFinger(
    [
      [0.37, 0.60, 0.032],
      [0.46, 0.65, 0.026],
      [0.53, 0.70, 0.020],
      [0.575, 0.73, 0.014],
    ],
    0.82
  );

  // Soft forearm fade toward bottom-left corner so it dissolves into pitch black
  ctx.globalCompositeOperation = "destination-in";
  const fadeGrad = ctx.createLinearGradient(0, height, width * 0.65, height * 0.3);
  fadeGrad.addColorStop(0.0, "rgba(255,255,255,0.05)");
  fadeGrad.addColorStop(0.22, "rgba(255,255,255,0.55)");
  fadeGrad.addColorStop(0.55, "rgba(255,255,255,0.96)");
  fadeGrad.addColorStop(1.0, "rgba(255,255,255,1)");
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(0, 0, width, height);

  const img = ctx.getImageData(0, 0, width, height).data;
  const cells: HandCell[] = [];
  const step = Math.max(7, Math.round(width / 54));
  const slitX = width * 0.875;
  const slitY = height * 0.355;

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const idx = (y * width + x) * 4 + 3;
      const alpha = img[idx] / 255;
      if (alpha > 0.16) {
        const distToSlit = Math.hypot(slitX - x, slitY - y);
        const nearTip = Math.max(0, 1 - distToSlit / (width * 0.55));
        cells.push({
          x,
          y,
          baseAlpha: Math.min(1, alpha * (0.45 + nearTip * 0.65)),
          distToSlit,
          bit: Math.random() > 0.5 ? "1" : "0",
          phase: Math.random() * Math.PI * 2,
          flipInterval: 260 + Math.random() * 1400 * (1.2 - nearTip * 0.7),
          lastFlip: Math.random() * 1000,
        });
      }
    }
  }

  return cells;
}

export function BinaryHandCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let cells: HandCell[] = [];
    let pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };

    const floatingBits: FloatingBit[] = Array.from({ length: 28 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.24 + Math.random() * 0.22,
      speed: (Math.random() > 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.08),
      bit: Math.random() > 0.5 ? "1" : "0",
      alpha: 0.1 + Math.random() * 0.24,
      size: 9 + Math.floor(Math.random() * 3),
    }));

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(300, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = buildHandCells(width, height);
    };

    setup();

    const onResize = () => setup();
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      pointer.active = false;
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    const fontMono =
      '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

    const render = (now: number) => {
      const t = now * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const ringRadius = Math.min(width, height) * 0.41;

      // 1. Delicate orbital hairline ring
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle inner dashed tick ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.setLineDash([2, 10]);
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Calibration crosshairs on the orbital perimeter
      const marks = [
        { a: Math.PI * 1.06, r: ringRadius * 1.02 },
        { a: Math.PI * 0.08, r: ringRadius * 1.05 },
        { a: Math.PI * 1.62, r: ringRadius * 1.02 },
      ];
      ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
      ctx.lineWidth = 1;
      for (const m of marks) {
        const mx = cx + Math.cos(m.a + Math.sin(t * 0.2) * 0.02) * m.r;
        const my = cy + Math.sin(m.a + Math.sin(t * 0.2) * 0.02) * m.r;
        ctx.beginPath();
        ctx.moveTo(mx - 3, my - 3);
        ctx.lineTo(mx + 3, my + 3);
        ctx.moveTo(mx + 3, my - 3);
        ctx.lineTo(mx - 3, my + 3);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Ambient floating binary bits in orbital field
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const fb of floatingBits) {
        const a = fb.angle + t * fb.speed;
        const bx = cx + Math.cos(a) * (width * fb.radius);
        const by = cy + Math.sin(a) * (height * fb.radius);
        const twinkle = 0.5 + 0.5 * Math.sin(t * 2.1 + fb.angle * 5);
        ctx.font = `300 ${fb.size}px ${fontMono}`;
        ctx.fillStyle = `rgba(255, 255, 255, ${(fb.alpha * twinkle).toFixed(3)})`;
        ctx.fillText(fb.bit, bx, by);
      }
      ctx.restore();

      // 3. Binary reaching hand cells
      const fontSize = Math.max(8, Math.round(width / 54));
      ctx.save();
      ctx.font = `400 ${fontSize}px ${fontMono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const breatheX = Math.sin(t * 1.1) * 2.2 + pointer.x * 0.55;
      const breatheY = Math.cos(t * 0.9) * 1.8 + pointer.y * 0.55;

      for (const cell of cells) {
        if (now - cell.lastFlip > cell.flipInterval) {
          cell.bit = cell.bit === "0" ? "1" : "0";
          cell.lastFlip = now;
        }

        // Luminescent wave flowing from wrist toward the light slit
        const wave = 0.5 + 0.5 * Math.sin(t * 2.6 - cell.distToSlit * 0.026 + cell.phase * 0.25);
        const tipGlow = Math.max(0, 1 - cell.distToSlit / (width * 0.26));
        const alpha = Math.min(
          0.98,
          cell.baseAlpha * (0.48 + wave * 0.45) + tipGlow * 0.35
        );

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fillText(cell.bit, cell.x + breatheX, cell.y + breatheY);
      }
      ctx.restore();

      // 4. Glowing vertical light slit (energy cursor) on the right
      const slitX = width * 0.875 + pointer.x * 0.15;
      const slitTop = height * 0.285;
      const slitHeight = height * 0.145;
      const pulse = 0.84 + 0.16 * Math.sin(t * 2.3) + (pointer.active ? 0.12 : 0);

      ctx.save();
      // Soft wide ambient bloom
      const halo = ctx.createRadialGradient(
        slitX,
        slitTop + slitHeight * 0.5,
        2,
        slitX,
        slitTop + slitHeight * 0.5,
        width * 0.16
      );
      halo.addColorStop(0, `rgba(255, 255, 255, ${(0.24 * pulse).toFixed(3)})`);
      halo.addColorStop(0.45, `rgba(255, 255, 255, ${(0.07 * pulse).toFixed(3)})`);
      halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(
        slitX - width * 0.18,
        slitTop - width * 0.1,
        width * 0.36,
        slitHeight + width * 0.2
      );

      // Crisp luminous core slit
      ctx.shadowColor = "rgba(255, 255, 255, 0.95)";
      ctx.shadowBlur = 18 * pulse;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(slitX - 1.5, slitTop, 3, slitHeight);
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="binary-stage" aria-label="Animated binary hand reaching toward glowing light bar">
      <canvas ref={canvasRef} className="binary-canvas" />
      <span className="binary-vertical-tag">THE NEXT POSSIBILITY</span>
      <div className="binary-mantra" aria-hidden="true">
        <span>OBSERVE.</span>
        <span>MEASURE.</span>
        <span>PUBLISH.</span>
        <span>VERIFY.</span>
        <span>REPEAT.</span>
      </div>
    </div>
  );
}
