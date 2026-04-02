"use client";

import { useEffect, useRef } from "react";

const COLORS = [
  [64, 224, 200],   // medium turquoise
  [72, 209, 190],   // teal
  [100, 230, 210],  // light teal
  [50, 200, 180],   // deeper teal
  [80, 240, 220],   // bright mint
  [55, 190, 175],   // muted teal
  [110, 235, 215],  // pale mint
  [45, 210, 195],   // aqua
  [90, 220, 205],   // seafoam
  [60, 215, 200],   // turquoise
  [120, 240, 225],  // light cyan
  [40, 195, 185],   // deep aqua
];

const PIXEL_SIZE = 24;

export default function WaterBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const gridRef = useRef<{ colorIdx: number; phase: number }[][]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cols = 0;
    let rows = 0;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / PIXEL_SIZE);
      rows = Math.ceil(canvas.height / PIXEL_SIZE);

      // Initialize grid with random colors and phases
      gridRef.current = [];
      for (let y = 0; y < rows; y++) {
        gridRef.current[y] = [];
        for (let x = 0; x < cols; x++) {
          gridRef.current[y][x] = {
            colorIdx: Math.floor(Math.random() * COLORS.length),
            phase: Math.random() * Math.PI * 2,
          };
        }
      }
    }

    resize();
    window.addEventListener("resize", resize);

    let time = 0;

    function draw() {
      if (!canvas || !ctx) return;
      time += 0.006;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cell = gridRef.current[y]?.[x];
          if (!cell) continue;

          // Wave-like shimmer: each cell shifts through colors based on position + time
          const wave = Math.sin(cell.phase + time + x * 0.3 + y * 0.2);
          const wave2 = Math.sin(cell.phase * 1.5 + time * 0.7 - x * 0.15 + y * 0.25);
          const combined = (wave + wave2) / 2;

          // Pick color index based on wave
          const shift = Math.floor((combined + 1) * 0.5 * COLORS.length) % COLORS.length;
          const baseIdx = (cell.colorIdx + shift) % COLORS.length;
          const color = COLORS[baseIdx];

          // Add subtle brightness variation for sun shimmer
          const brightness = 1 + combined * 0.12;
          const r = Math.min(255, Math.round(color[0] * brightness));
          const g = Math.min(255, Math.round(color[1] * brightness));
          const b = Math.min(255, Math.round(color[2] * brightness));

          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        }
      }

      frameRef.current = requestAnimationFrame(draw);
    }

    frameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="water-bg" />;
}
