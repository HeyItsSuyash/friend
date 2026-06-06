"use client";

import { useEffect, useRef, useState } from "react";

interface DrawingCanvasProps {
  symbol: string;
  sceneIndex: number;
  isAccelerated?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export default function DrawingCanvas({ symbol, sceneIndex, isAccelerated = false }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const [roughInstance, setRoughInstance] = useState<any>(null);

  // Helper to generate coordinates for a heart shape
  const getHeartPoints = (cx: number, cy: number, scale: number) => {
    const points: [number, number][] = [];
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      points.push([cx + x * scale, cy - y * scale]); // Invert Y because canvas Y grows downward
    }
    return points;
  };

  // Load roughjs dynamically to prevent SSR document undefined issues
  useEffect(() => {
    let active = true;
    import("roughjs").then((module) => {
      if (active) {
        setRoughInstance(module.default);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !roughInstance) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const rc = roughInstance.canvas(canvas);

    // Color definitions
    const lineColor = "#8e887d"; // Muted dirty brown-gray
    const options = {
      stroke: lineColor,
      strokeWidth: 0.6,
      roughness: 1.0, // organic handdrawn look
      bowing: 1.0,
      preserveVertices: true,
      disableMultiStroke: true,
    };

    // Initialize particles (dust)
    const particles: Particle[] = Array.from({ length: 45 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.25 + 0.05,
    }));

    let progress = 0;
    const speed = isAccelerated ? 0.15 : 0.04; // Increments per 250ms frame

    let lastTime = 0;
    const frameInterval = 250; // 4fps stop-motion paperflip frame rate

    const render = (timestamp: number) => {
      if (!lastTime) lastTime = timestamp;
      const elapsed = timestamp - lastTime;

      // Only redraw and update at 4fps for paperflip stop-motion jitter
      if (elapsed >= frameInterval) {
        lastTime = timestamp;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;

        // 1. Draw Dust Particles
        ctx.fillStyle = "#d6d1c4";
        particles.forEach((p) => {
          p.x += p.vx * 3; // step size scaled for frame intervals
          p.y += p.vy * 3;

          // Wrap edges
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;

          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0; // reset

        // 2. Draw Hand-Drawn Wiggling Frame Borders
        const margin = 20;
        rc.linearPath([
          [margin, margin],
          [w - margin, margin],
          [w - margin, h - margin],
          [margin, h - margin],
          [margin, margin]
        ], options);

        // 3. Draw Scene-Specific Hand-Drawn Corner Doodles (Paperflip animation)
        ctx.globalAlpha = 0.25; // Keep background doodles subtle

        // Scene 0 (Intro)
        if (sceneIndex === 0) {
          // Spiral doodle in top-right
          const sx = w - 80;
          const sy = 80;
          const spiralPoints: [number, number][] = [];
          for (let i = 0; i < 24; i++) {
            const angle = 0.25 * i;
            const r = 1.8 * i;
            spiralPoints.push([sx + Math.cos(angle) * r, sy + Math.sin(angle) * r]);
          }
          rc.curve(spiralPoints, options);

          // Tally marks in bottom-left
          const tx = 80;
          const ty = h - 90;
          for (let i = 0; i < 5; i++) {
            if (i === 4) {
              rc.line(tx - 4, ty + 18, tx + 34, ty - 4, options);
            } else {
              rc.line(tx + i * 8, ty, tx + i * 8 + 1, ty + 15, options);
            }
          }
        }

        // Scene 1 (Auth)
        else if (sceneIndex === 1) {
          // Shaky padlock in top-right
          const px = w - 75;
          const py = 75;
          rc.arc(px, py - 4, 18, 18, Math.PI, 0, false, options);
          rc.rectangle(px - 11, py - 4, 22, 18, options);

          // Shaky grid hash on bottom-left
          const gx = 70;
          const gy = h - 90;
          rc.line(gx, gy, gx + 30, gy, options);
          rc.line(gx, gy + 12, gx + 30, gy + 12, options);
          rc.line(gx + 10, gy - 8, gx + 10, gy + 20, options);
          rc.line(gx + 20, gy - 8, gx + 20, gy + 20, options);
        }

        // Scene 2 (Timeline)
        else if (sceneIndex === 2) {
          // Hourglass doodle top-right
          const hx = w - 75;
          const hy = 75;
          rc.linearPath([
            [hx - 12, hy - 16],
            [hx + 12, hy - 16],
            [hx - 12, hy + 16],
            [hx + 12, hy + 16],
            [hx - 12, hy - 16]
          ], options);

          // Pendulum bottom-left
          const px = 70;
          const py = h - 100;
          rc.line(px, py, px - 10, py + 30, options);
          rc.circle(px - 10, py + 34, 8, options);
        }

        // Scene 3 (House)
        else if (sceneIndex === 3) {
          // Simple house shape top-right
          const hx = w - 80;
          const hy = 80;
          rc.linearPath([
            [hx - 15, hy + 15],
            [hx - 15, hy - 10],
            [hx, hy - 25],
            [hx + 15, hy - 10],
            [hx + 15, hy + 15],
            [hx - 15, hy + 15]
          ], options);

          // Small key bottom-left
          const kx = 70;
          const ky = h - 85;
          rc.circle(kx, ky, 8, options);
          rc.line(kx + 4, ky, kx + 24, ky, options);
          rc.line(kx + 16, ky, kx + 16, ky + 5, options);
          rc.line(kx + 20, ky, kx + 20, ky + 5, options);
        }

        // Scene 4 (Lake)
        else if (sceneIndex === 4) {
          // Wave lines top-right
          const wx = w - 90;
          const wy = 70;
          for (let j = 0; j < 3; j++) {
            const wavePoints: [number, number][] = [];
            for (let i = 0; i <= 4; i++) {
              wavePoints.push([wx + i * 8, wy + j * 8 + Math.sin(i) * 2]);
            }
            rc.curve(wavePoints, options);
          }

          // Small fish outline bottom-left
          const fx = 70;
          const fy = h - 80;
          rc.curve([
            [fx, fy],
            [fx + 15, fy - 6],
            [fx + 30, fy],
            [fx + 15, fy + 6],
            [fx, fy]
          ], options);
          rc.line(fx + 30, fy, fx + 36, fy - 4, options);
          rc.line(fx + 30, fy, fx + 36, fy + 4, options);
        }

        // Scene 5 (Final Room)
        else if (sceneIndex === 5) {
          // Shaky knob top-right
          const dx = w - 75;
          const dy = 75;
          rc.circle(dx, dy, 12, options);
          rc.circle(dx, dy, 4, options);
          rc.line(dx - 15, dy, dx + 15, dy, options);

          // Ladder bottom-left
          const lx = 70;
          const ly = h - 100;
          rc.line(lx, ly, lx, ly + 40, options);
          rc.line(lx + 15, ly, lx + 15, ly + 40, options);
          for (let i = 0; i < 4; i++) {
            rc.line(lx, ly + 8 + i * 8, lx + 15, ly + 8 + i * 8, options);
          }
        }

        ctx.globalAlpha = 1.0; // reset

        // 4. Draw Main Central Symbol
        if (symbol) {
          ctx.globalAlpha = Math.min(progress * 1.5, 0.35); // Keep central symbol subtle

          if (symbol === "lake") {
            const lakePoints: [number, number][] = [];
            const numPoints = 12;
            const rx = 140;
            const ry = 80;
            for (let i = 0; i <= numPoints; i++) {
              const angle = (i / numPoints) * Math.PI * 2;
              const noiseX = Math.sin(angle * 3) * 15;
              const noiseY = Math.cos(angle * 4) * 8;
              lakePoints.push([
                cx + Math.cos(angle) * rx + noiseX,
                cy + Math.sin(angle) * ry + noiseY,
              ]);
            }

            const visibleLakePoints = lakePoints.slice(0, Math.floor(lakePoints.length * Math.min(progress * 1.2, 1)));
            if (visibleLakePoints.length > 1) {
              rc.linearPath(visibleLakePoints, options);
            }

            if (progress > 0.5) {
              const crackProgress = Math.min((progress - 0.5) * 2, 1);
              const crack1: [number, number][] = [
                [cx - 50, cy - 20],
                [cx - 10, cy],
                [cx + 30, cy - 10],
              ];
              const crack2: [number, number][] = [
                [cx - 10, cy],
                [cx + 10, cy + 20],
                [cx + 50, cy + 10],
              ];

              const visibleC1 = crack1.slice(0, Math.floor(crack1.length * crackProgress) + 1);
              const visibleC2 = crack2.slice(0, Math.floor(crack2.length * crackProgress) + 1);

              if (visibleC1.length > 1) rc.linearPath(visibleC1, options);
              if (visibleC2.length > 1) rc.linearPath(visibleC2, options);
            }
          }

          else if (symbol === "telephone") {
            const wirePoints: [number, number][] = [];
            const startX = cx - 180;
            const endX = cx + 180;
            const steps = 30;

            for (let i = 0; i <= steps; i++) {
              const t = i / steps;
              const x = startX + t * (endX - startX);
              const y = cy - 20 + Math.sin(t * Math.PI * 4.5) * 15;
              wirePoints.push([x, y]);
            }

            const visibleWire = wirePoints.slice(0, Math.floor(wirePoints.length * Math.min(progress * 1.3, 1)));
            if (visibleWire.length > 1) {
              rc.linearPath(visibleWire, options);
            }

            if (progress > 0.7) {
              const circleProgress = Math.min((progress - 0.7) * 3.3, 1);
              rc.circle(startX, cy - 20, 8 * circleProgress, options);
              rc.circle(endX, cy - 20, 8 * circleProgress, options);
            }
          }

          else if (symbol === "doorway") {
            const rectW = 90;
            const rectH = 150;
            const rx = cx - rectW / 2;
            const ry = cy - rectH / 2 - 30;

            const doorPoints: [number, number][] = [
              [rx, ry + rectH],
              [rx, ry],
              [rx + rectW, ry],
              [rx + rectW, ry + rectH],
            ];

            const visibleDoor = doorPoints.slice(0, Math.floor(doorPoints.length * Math.min(progress * 1.5, 1)) + 1);
            if (visibleDoor.length > 1) {
              rc.linearPath(visibleDoor, options);
            }

            if (progress > 0.5) {
              const stairsProgress = Math.min((progress - 0.5) * 2, 1);
              const stairY = ry + rectH + 10;
              const numStairs = 5;
              for (let i = 0; i < numStairs * stairsProgress; i++) {
                const width = rectW + i * 16;
                const x1 = cx - width / 2;
                const x2 = cx + width / 2;
                const y = stairY + i * 12;
                rc.line(x1, y, x2, y, options);
              }
            }
          }

          else if (symbol === "heart-meet") {
            const scale = 2.5;
            const distance = 120 * (1 - Math.min(progress * 1.1, 1));
            
            const h1Points = getHeartPoints(cx - 30 - distance / 2, cy, scale);
            const h2Points = getHeartPoints(cx + 30 + distance / 2, cy, scale);
            
            rc.curve(h1Points, options);
            rc.curve(h2Points, options);
          }

          else if (symbol === "heart-break") {
            const scale = 2.5;
            const drift = Math.min(progress * 1.5, 1) * 20;
            
            const fullPoints = getHeartPoints(cx, cy, scale);
            
            // Map separate halves of the heart points to mimic paper splitting
            const leftHalf = fullPoints.filter(p => p[0] <= cx).map(p => [p[0] - drift, p[1]] as [number, number]);
            const rightHalf = fullPoints.filter(p => p[0] >= cx).map(p => [p[0] + drift, p[1]] as [number, number]);
            
            rc.curve(leftHalf, options);
            rc.curve(rightHalf, options);

            // Shaky vertical crack line separating them
            if (progress > 0.4) {
              rc.line(cx, cy - 35, cx, cy + 35, options);
            }
          }

          else if (symbol === "heart-dissolve") {
            const scale = 2.5;
            const collapseVal = Math.min(progress * 1.5, 1);
            
            const heartPoints = getHeartPoints(cx, cy, scale * (1 - collapseVal * 0.4));
            rc.curve(heartPoints, options);

            // Rising particles fading away
            if (progress > 0.3) {
              const numParticles = 6;
              for (let i = 0; i < numParticles; i++) {
                const px = cx + (Math.random() - 0.5) * 50;
                const py = cy - 20 - (progress * 60) - (i * 8) % 40;
                rc.circle(px, py, 2, options);
              }
            }
          }

          else if (symbol === "elevator") {
            const shaftH = h * 0.6;
            const shaftW = 80;
            const sy = cy - shaftH / 2;
            
            const ly1 = sy + shaftH * Math.min(progress * 1.2, 1);
            rc.line(cx - shaftW / 2, sy, cx - shaftW / 2, ly1, options);
            rc.line(cx + shaftW / 2, sy, cx + shaftW / 2, ly1, options);

            if (progress > 0.4) {
              const crossProgress = Math.min((progress - 0.4) * 1.8, 1);
              const steps = 8;
              for (let i = 0; i < steps * crossProgress; i++) {
                const y = sy + (shaftH / (steps - 1)) * i;
                rc.line(cx - shaftW / 2, y, cx + shaftW / 2, y, options);
              }
            }

            // Carriage box stopped in the middle
            if (progress > 0.6) {
              const carriageY = cy - 10;
              const carriageW = 60;
              const carriageH = 70;
              rc.rectangle(cx - carriageW / 2, carriageY - carriageH / 2, carriageW, carriageH, options);
              rc.line(cx, carriageY - carriageH / 2, cx, carriageY + carriageH / 2, options);
            }
          }

          else if (symbol === "letter") {
            const rectW = 120;
            const rectH = 80;
            const rx = cx - rectW / 2;
            const ry = cy - rectH / 2;

            const envelopePoints: [number, number][] = [
              [rx, ry],
              [rx + rectW, ry],
              [rx + rectW, ry + rectH],
              [rx, ry + rectH],
              [rx, ry],
            ];
            
            const visibleEnvelope = envelopePoints.slice(0, Math.floor(envelopePoints.length * Math.min(progress * 1.3, 1)) + 1);
            if (visibleEnvelope.length > 1) {
              rc.linearPath(visibleEnvelope, options);
            }

            // Envelope fold fold-down
            if (progress > 0.5) {
              const foldProgress = Math.min((progress - 0.5) * 2, 1);
              const tx = cx;
              const ty = cy + 10;
              
              rc.line(rx, ry, rx + (tx - rx) * foldProgress, ry + (ty - ry) * foldProgress, options);
              rc.line(rx + rectW, ry, rx + rectW - (rx + rectW - tx) * foldProgress, ry + (ty - ry) * foldProgress, options);
            }
          }

          else if (symbol === "floorplan") {
            const fpW = 280;
            const fpH = 180;
            const fx = cx - fpW / 2;
            const fy = cy - fpH / 2;

            const mainRect: [number, number][] = [
              [fx, fy],
              [fx + fpW, fy],
              [fx + fpW, fy + fpH],
              [fx, fy + fpH],
              [fx, fy],
            ];

            const visibleLines = mainRect.slice(0, Math.floor(mainRect.length * Math.min(progress * 1.3, 1)) + 1);
            if (visibleLines.length > 1) {
              rc.linearPath(visibleLines, options);
            }

            if (progress > 0.5) {
              const wallProgress = Math.min((progress - 0.5) * 2, 1);
              rc.line(fx + fpW * 0.4, fy, fx + fpW * 0.4, fy + fpH * wallProgress * 0.7, options);
              rc.line(fx, fy + fpH * 0.5, fx + fpW * wallProgress * 0.4, fy + fpH * 0.5, options);
            }
          }

          else if (symbol === "bulb") {
            const radius = 25;
            const by = cy - 40;
            
            rc.line(cx, 0, cx, by - radius, options);
            
            if (progress > 0.3) {
              const socketY = by - radius;
              rc.rectangle(cx - 10, socketY, 20, 10, options);
            }

            if (progress > 0.5) {
              rc.circle(cx, by, radius * 2, options);
            }

            if (progress > 0.8) {
              rc.line(cx - 5, by - 5, cx, by - 12, options);
              rc.line(cx + 5, by - 5, cx, by - 12, options);
            }
          }

          ctx.globalAlpha = 1.0;
        }

        // Increment progress (drawing speed)
        if (progress < 1) {
          progress = Math.min(progress + speed, 1);
        }
      }

      // Loop indefinitely at 60fps, but delta checks clamp redrawing to 4fps
      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [symbol, sceneIndex, isAccelerated, roughInstance]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 block"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
