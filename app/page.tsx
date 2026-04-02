"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import WaterBackground from "./water-bg";

const SCREEN = {
  left: 0.095,
  top: 0.035,
  right: 0.9,
  bottom: 0.56,
};

const MARQUEE_TEXT = "\u2605 Welcome to The Render Pool \u2605 Drop your screenshot into the CRT \u2605 Inspired by Tropical Virtual \u2605 Best viewed in Netscape Navigator 4.0 \u2605 You are visitor #000420 \u2605 ";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameImg, setFrameImg] = useState<HTMLImageElement | null>(null);
  const [userImg, setUserImg] = useState<HTMLImageElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragStartOffset, setDragStartOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setFrameImg(img);
    img.src = "/crt-frame.png";
  }, []);

  const getScreenRect = useCallback(
    (fw: number, fh: number) => ({
      x: Math.round(fw * SCREEN.left),
      y: Math.round(fh * SCREEN.top),
      w: Math.round(fw * (SCREEN.right - SCREEN.left)),
      h: Math.round(fh * (SCREEN.bottom - SCREEN.top)),
    }),
    []
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frameImg) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = frameImg.naturalWidth;
    canvas.height = frameImg.naturalHeight;
    const screen = getScreenRect(frameImg.naturalWidth, frameImg.naturalHeight);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (userImg) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(screen.x, screen.y, screen.w, screen.h);
      ctx.clip();

      const imgAspect = userImg.naturalWidth / userImg.naturalHeight;
      const screenAspect = screen.w / screen.h;
      let drawW: number, drawH: number;
      if (imgAspect > screenAspect) {
        drawH = screen.h * scale;
        drawW = drawH * imgAspect;
      } else {
        drawW = screen.w * scale;
        drawH = drawW / imgAspect;
      }
      const drawX = screen.x + (screen.w - drawW) / 2 + offset.x;
      const drawY = screen.y + (screen.h - drawH) / 2 + offset.y;
      ctx.drawImage(userImg, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    ctx.drawImage(frameImg, 0, 0);
  }, [frameImg, userImg, offset, scale, getScreenRect]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Native touch handler: prevent scroll only when touching inside the CRT screen
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frameImg) return;

    const handler = (e: TouchEvent) => {
      if (!userImg) return;
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (touch.clientX - rect.left) * scaleX;
      const y = (touch.clientY - rect.top) * scaleY;
      const screen = getScreenRect(frameImg.naturalWidth, frameImg.naturalHeight);
      if (x >= screen.x && x <= screen.x + screen.w && y >= screen.y && y <= screen.y + screen.h) {
        e.preventDefault();
      }
    };

    canvas.addEventListener("touchstart", handler, { passive: false });
    return () => canvas.removeEventListener("touchstart", handler);
  }, [frameImg, userImg, getScreenRect]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setUserImg(img);
        setOffset({ x: 0, y: 0 });
        setScale(1);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  // Check if a point (in client coords) is inside the CRT screen area
  const isInsideScreen = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !frameImg) return false;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;
      const screen = getScreenRect(frameImg.naturalWidth, frameImg.naturalHeight);
      return x >= screen.x && x <= screen.x + screen.w && y >= screen.y && y <= screen.y + screen.h;
    },
    [frameImg, getScreenRect]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!userImg || !canvasRef.current) return;
      if (isInsideScreen(e.clientX, e.clientY)) {
        e.preventDefault();
        setDragStart({ x: e.clientX, y: e.clientY });
        setDragStartOffset({ ...offset });
        canvasRef.current.setPointerCapture(e.pointerId);
      }
      // If not inside screen, do nothing — let the browser handle scroll
    },
    [userImg, offset, isInsideScreen]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragStart || !canvasRef.current) return;
      e.preventDefault();
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      setOffset({
        x: dragStartOffset.x + (e.clientX - dragStart.x) * scaleX,
        y: dragStartOffset.y + (e.clientY - dragStart.y) * scaleX,
      });
    },
    [dragStart, dragStartOffset]
  );

  const onPointerUp = useCallback(() => {
    setDragStart(null);
  }, []);

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!userImg) return;
      e.preventDefault();
      setScale((prev) => Math.max(0.5, Math.min(3, prev - e.deltaY * 0.001)));
    },
    [userImg]
  );

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "render-pool-crt.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }, []);

  const handleReset = useCallback(() => {
    setUserImg(null);
    setOffset({ x: 0, y: 0 });
    setScale(1);
  }, []);

  return (
    <div
      className="flex flex-col items-center min-h-screen"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <WaterBackground />

      {/* Construction tape top */}
      <div className="construction-tape w-full" />

      {/* Scrolling marquee */}
      <div className="marquee-outer bg-[#000040] border-y-2 border-[#33ff99] py-1">
        <div className="marquee-track">
          <span className="text-[#ff00ff] text-xl px-4">{MARQUEE_TEXT}</span>
          <span className="text-[#ff00ff] text-xl px-4">{MARQUEE_TEXT}</span>
        </div>
      </div>

      {/* Banner */}
      <div className="w-full max-w-3xl px-4 mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banner.png"
          alt="The Render Pool banner"
          className="w-full bevel-border"
        />
      </div>

      {/* Title */}
      <div className="text-center mt-4 px-4">
        <h1 className="font-[family-name:var(--font-press-start)] text-sm sm:text-lg text-[#00ffff] leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" style={{textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000'}}>
          ~*~ The Render Pool ~*~
        </h1>
        <p className="text-[#33ff99] text-2xl mt-2" style={{textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000'}}>
          \\ CRT Screenshot Maker //
        </p>
        <p className="text-[#ffff00] text-lg mt-1 blink" style={{textShadow: '1px 1px 0 #000, -1px -1px 0 #000'}}>
          &gt;&gt;&gt; DROP YOUR SCREENSHOT BELOW &lt;&lt;&lt;
        </p>
      </div>

      {/* HR divider - 90s style */}
      <div className="w-full max-w-2xl px-4 my-3">
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#ff00ff] to-transparent" />
      </div>

      {/* Canvas container */}
      <div className={`relative w-full max-w-2xl px-4 transition-all ${isDragging ? "scale-105" : ""}`}>
        <div className="bevel-border bg-[#000040] p-2">
          <canvas
            ref={canvasRef}
            className="w-full h-auto cursor-grab active:cursor-grabbing"
            style={{ touchAction: "auto" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onWheel={onWheel}
          />

          {!userImg && frameImg && (
            <div
              className="absolute inset-0 flex items-start justify-center pt-[30%] cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="bg-[#000080]/90 border-2 border-dashed border-[#00ffff] px-8 py-6 text-center">
                <p className="text-[#00ffff] text-2xl font-bold mb-2">
                  ~ Drop Screenshot Here ~
                </p>
                <p className="text-[#33ff99] text-xl">or click to upload</p>
                <p className="text-[#ff00ff] text-lg mt-2 spin-slow inline-block">*</p>
              </div>
            </div>
          )}
        </div>

        <p className="text-[#444] text-sm text-center mt-1" style={{textShadow: '1px 1px 0 rgba(255,255,255,0.3)'}}>
          drag to reposition // scroll to zoom
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {/* Action buttons */}
      {userImg && (
        <div className="flex gap-4 mt-4">
          <button
            onClick={handleDownload}
            className="glow-btn px-6 py-3 bg-[#ff00ff] hover:bg-[#ff44ff] text-black font-[family-name:var(--font-press-start)] text-xs bevel-border transition-colors"
          >
            SAVE IMAGE
          </button>
          <button
            onClick={handleReset}
            className="glow-btn px-6 py-3 bg-[#333] hover:bg-[#555] text-[#00ff00] font-[family-name:var(--font-press-start)] text-xs bevel-border transition-colors"
          >
            RESET
          </button>
        </div>
      )}

      {/* HR divider */}
      <div className="w-full max-w-2xl px-4 my-4">
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#00ffff] to-transparent" />
      </div>

      {/* Footer - 90s guestbook style */}
      <div className="text-center mb-4 px-4">
        <p className="text-[#333] text-lg" style={{textShadow: '1px 1px 0 rgba(255,255,255,0.3)'}}>
          Inspired by{" "}
          <span className="rainbow-text font-bold" style={{textShadow: '1px 1px 0 #000'}}>Tropical Virtual</span>
          {" "}/ The Render Pool
        </p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-[#808080] text-sm">Visitors:</span>
          <span className="hit-counter text-sm">000420</span>
        </div>
        <p className="text-[#555] text-xs mt-3">
          Best viewed at 800x600 resolution
        </p>

        {/* NANA logo */}
        <a
          href="https://nanalifestyle.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block hover:scale-110 transition-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/nana-holo-logo.png"
            alt="NANA"
            className="w-24 h-auto mx-auto"
          />
        </a>
      </div>

      {/* Construction tape bottom */}
      <div className="construction-tape w-full mt-auto" />
    </div>
  );
}
