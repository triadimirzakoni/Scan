"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ff3b5c", "#5b9cff", "#8cc0ff", "#e8a33d", "#c084fc", "#4ade80"];
const NAMES = ["AI-01", "gemini.exe", "bot_proper", "AI-07", "reviewer", "agent_x"];

/**
 * Kawanan kursor yang mengejar penunjuk mouse (atau titik tengah kalau mouse
 * belum bergerak). Digambar di satu canvas, tidak menangkap klik.
 */
export default function CursorSwarm({
  count,
  scale = 1,
  labels = false,
  className = "",
}: {
  count: number;
  scale?: number;
  labels?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const bots = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: 0,
      vy: 0,
      angle: (i / count) * Math.PI * 2,
      speed: 0.006 + Math.random() * 0.012,
      rx: 0.2 + Math.random() * 0.28,
      ry: 0.2 + Math.random() * 0.28,
      color: COLORS[i % COLORS.length],
      label: labels && i % 5 === 0 ? NAMES[(i / 5) % NAMES.length] : "",
    }));

    let mouse: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      mouse = x >= 0 && y >= 0 && x <= w && y <= h ? { x, y } : null;
    };

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = mouse ? mouse.x : w / 2;
      const cy = mouse ? mouse.y : h / 2;
      const spread = mouse ? 0.55 : 1;

      for (const b of bots) {
        b.angle += b.speed;
        const tx = cx + Math.cos(b.angle) * w * b.rx * spread;
        const ty = cy + Math.sin(b.angle * 1.3) * h * b.ry * spread;
        b.vx = (b.vx + (tx - b.x) * 0.004) * 0.92;
        b.vy = (b.vy + (ty - b.y) * 0.004) * 0.92;
        b.x += b.vx;
        b.y += b.vy;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(scale, scale);
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 18);
        ctx.lineTo(4.5, 14);
        ctx.lineTo(8, 21);
        ctx.lineTo(11, 19.5);
        ctx.lineTo(7.5, 13);
        ctx.lineTo(13, 12.5);
        ctx.closePath();
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (b.label) {
          ctx.font = "600 10px sans-serif";
          const tw = ctx.measureText(b.label).width;
          ctx.fillStyle = b.color;
          ctx.fillRect(12, 20, tw + 10, 16);
          ctx.fillStyle = "#0a1020";
          ctx.fillText(b.label, 17, 31.5);
        }
        ctx.restore();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    // untuk pengguna yang mematikan animasi: sebar sekali, lalu diam
    if (still) draw();
    else frame = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [count, scale, labels]);

  return <canvas ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
