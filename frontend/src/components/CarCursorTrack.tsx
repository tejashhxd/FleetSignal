import React, { useEffect, useRef, useState } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  age: number;
}

/**
 * Full-page steerable car cursor with a smooth quadratic-curve road track
 * aligned directly behind the car's wheels, plus a scroll-linked Fleet Track bar.
 */
export const CarCursorTrack: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Page scroll progress for the full-width road track
  useEffect(() => {
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(pct);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Steerable car cursor + smooth curve-aligned track canvas
  useEffect(() => {
    if (!isFinePointer) return;

    document.documentElement.classList.add('car-cursor-active');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') || null;

    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;
    let curAngle = 0;
    let lastSampleX = curX;
    let lastSampleY = curY;
    let visible = false;

    const MAX_POINTS = 140; // Long enough to complete full circles around headings/text
    const MAX_AGE = 105; // ~1.75s at 60fps so circles stay visible while completing
    const HALF_TRACK = 5.6; // Matches the car SVG left/right wheel centers
    const trail: TrailPoint[] = [];

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        lastSampleX = curX;
        lastSampleY = curY;
        visible = true;
      }

      const targetEl = e.target as HTMLElement | null;
      const interactive = Boolean(
        targetEl?.closest('button, a, select, input, textarea, label, [role="button"]')
      );
      setIsHoveringInteractive(interactive);
    };

    const onMouseLeave = () => {
      visible = false;
      if (carRef.current) {
        carRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    let rafId = 0;

    const tick = () => {
      // Responsive pointer tracking so circles stay round & accurate without corner-cutting
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.78;
      curY += dy * 0.78;

      const stepDx = curX - lastSampleX;
      const stepDy = curY - lastSampleY;
      const stepDist = Math.hypot(stepDx, stepDy);

      if (visible && stepDist >= 2.5) {
        // Compute exact path tangent from actual displacement so track & car share the exact curve
        const pathAngle = Math.atan2(stepDy, stepDx);
        let diff = pathAngle - curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        curAngle += diff * 0.65;

        // Unit normal perpendicular to actual path tangent
        const nx = -Math.sin(pathAngle);
        const ny = Math.cos(pathAngle);

        // Emit point directly on the path center (the car body sits right over this spine)
        trail.push({
          x: curX,
          y: curY,
          nx,
          ny,
          age: 0,
        });

        lastSampleX = curX;
        lastSampleY = curY;
        if (trail.length > MAX_POINTS) {
          trail.shift();
        }
      }

      // Position & rotate the car directly centered on the spine (curX, curY)
      if (carRef.current) {
        carRef.current.style.opacity = visible ? '1' : '0';
        const deg = (curAngle * 180) / Math.PI;
        carRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) rotate(${deg.toFixed(1)}deg)`;
      }

      // Render silky quadratic-smoothed road bed + aligned twin tire tracks
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].age += 1;
          if (trail[i].age > MAX_AGE) {
            trail.splice(i, 1);
          }
        }

        if (trail.length > 3) {
          const BUCKETS = 6;
          const total = trail.length - 1;
          for (let b = 0; b < BUCKETS; b++) {
            const startIdx = Math.max(1, Math.floor((b / BUCKETS) * total));
            const endIdx = Math.min(total - 1, Math.floor(((b + 1) / BUCKETS) * total));
            if (endIdx <= startIdx) continue;

            const midPoint = trail[Math.floor((startIdx + endIdx) * 0.5)];
            const life = Math.max(0, 1 - midPoint.age / MAX_AGE);
            if (life <= 0.02) continue;

            const drawSmoothBucket = (
              offsetSide: number,
              strokeStyle: string,
              lineWidth: number,
              dashed = false
            ) => {
              ctx.save();
              ctx.beginPath();
              if (dashed) {
                ctx.setLineDash([7, 7]);
              }
              const p0 = trail[startIdx - 1];
              const p1 = trail[startIdx];
              const sx = (p0.x + p0.nx * offsetSide + p1.x + p1.nx * offsetSide) * 0.5;
              const sy = (p0.y + p0.ny * offsetSide + p1.y + p1.ny * offsetSide) * 0.5;
              ctx.moveTo(sx, sy);

              for (let i = startIdx; i <= endIdx; i++) {
                const curr = trail[i];
                const next = trail[i + 1];
                const cx = curr.x + curr.nx * offsetSide;
                const cy = curr.y + curr.ny * offsetSide;
                const mx = (cx + next.x + next.nx * offsetSide) * 0.5;
                const my = (cy + next.y + next.ny * offsetSide) * 0.5;
                ctx.quadraticCurveTo(cx, cy, mx, my);
              }

              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = lineWidth;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.stroke();
              ctx.restore();
            };

            // 1. Seamless sky-blue road bed centered right under the car
            drawSmoothBucket(0, `rgba(14, 165, 233, ${0.16 * life})`, 15);
            // 2. Left & right tire rails aligned to the car's wheel track
            drawSmoothBucket(HALF_TRACK, `rgba(22, 75, 145, ${0.38 * life})`, 1.6);
            drawSmoothBucket(-HALF_TRACK, `rgba(22, 75, 145, ${0.38 * life})`, 1.6);
            // 3. Center dashed lane marking
            drawSmoothBucket(0, `rgba(255, 255, 255, ${0.9 * life})`, 1.4, true);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('car-cursor-active');
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isFinePointer]);

  return (
    <>
      {/* 1. Scroll-Linked Page-Wide Highway Track Strip */}
      <div
        aria-hidden="true"
        className="sticky top-[68px] z-20 w-full bg-[#EFF6FF]/90 backdrop-blur-sm border-b border-[#DBEAFE] px-5 sm:px-8 py-1.5"
      >
        <div className="max-w-[1440px] mx-auto flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider text-[#164B91] font-semibold shrink-0">
            Fleet Track
          </span>

          <div className="relative flex-1 h-4 rounded-full bg-gradient-to-r from-[#DCEBFE] via-[#E0F2FE] to-[#DCEBFE] border border-[#BFDBFE] overflow-hidden flex items-center">
            <div
              className="w-full h-[1.5px] opacity-70"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to right, #164B91 0px, #164B91 8px, transparent 8px, transparent 16px)',
              }}
            />
            <div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#164B91]/20 to-[#0EA5E9]/35 transition-[width] duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-[left] duration-75 flex items-center"
              style={{ left: `calc(${Math.max(2, Math.min(98, scrollProgress * 100))}%)` }}
            >
              <svg width="34" height="14" viewBox="0 0 34 14" fill="none">
                <path d="M31 7 L34 4 L34 10 Z" fill="#38BDF8" fillOpacity="0.6" />
                <path
                  d="M2 9.5 C2 7.5 3.5 6.5 6 6.2 L10.5 3 C12 2 14.5 1.8 18.5 1.8 C21.5 1.8 23.8 2.8 26 5.5 L29.5 6.2 C31 6.5 32 7.6 32 9.2 L32 10.5 C32 11 31.5 11.4 30.8 11.4 L3.2 11.4 C2.5 11.4 2 11 2 10.5 Z"
                  fill="#164B91"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
                <path
                  d="M11.3 5.8 L13.8 3.2 L18.5 3.2 L18.5 5.8 Z M19.6 5.8 L19.6 3.2 L22.6 3.2 L24.6 5.8 Z"
                  fill="#BAE6FD"
                />
                <circle cx="8.5" cy="11.4" r="2.2" fill="#0B192C" stroke="#FFFFFF" strokeWidth="0.9" />
                <circle cx="25.5" cy="11.4" r="2.2" fill="#0B192C" stroke="#FFFFFF" strokeWidth="0.9" />
              </svg>
            </div>
          </div>

          <span className="font-mono text-[10px] text-[#0284C7] font-semibold w-10 text-right shrink-0">
            {Math.round(scrollProgress * 100)}%
          </span>
        </div>
      </div>

      {/* 2. Viewport Track Canvas + Steerable Top-Down Car Cursor */}
      {isFinePointer && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9998]"
          />
          <div
            ref={carRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[9999] opacity-0 transition-opacity duration-150 will-change-transform"
          >
            <svg
              width={isHoveringInteractive ? '36' : '34'}
              height={isHoveringInteractive ? '22' : '22'}
              viewBox="0 0 36 22"
              fill="none"
              className="drop-shadow-[0_3px_6px_rgba(22,75,145,0.32)] transition-transform duration-150"
            >
              <path d="M29 6 L36 2 L36 20 L29 16 Z" fill="url(#headlightGrad)" />
              <defs>
                <linearGradient id="headlightGrad" x1="29" y1="11" x2="36" y2="11" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Symmetric body centered on y=11, matching HALF_TRACK=5.6px */}
              <rect
                x="3"
                y="3.5"
                width="26"
                height="15"
                rx="6"
                fill={isHoveringInteractive ? '#0EA5E9' : '#164B91'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <path
                d="M17 5.3 C19.8 5.5 21.8 7 22.2 11 C21.8 15 19.8 16.5 17 16.7 L15 16.2 L15 5.8 Z"
                fill="#E0F2FE"
              />
              <path
                d="M7.5 6.2 L10.5 6.5 L10.5 15.5 L7.5 15.8 C6.5 14 6.5 8 7.5 6.2 Z"
                fill="#BAE6FD"
              />
              <rect x="11.2" y="6.8" width="3.5" height="8.4" rx="1.2" fill="#FFFFFF" fillOpacity="0.88" />
              <circle cx="27.2" cy="6.2" r="1.1" fill="#E0F2FE" />
              <circle cx="27.2" cy="15.8" r="1.1" fill="#E0F2FE" />
              <circle cx="18" cy="11" r="1.2" fill="#38BDF8" />
            </svg>
          </div>
        </>
      )}
    </>
  );
};
