import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  age: number;
}

/**
 * Vertical Car Scrollbar + Live Page Car Cursor:
 * - Keeps a single vertical Car Scrollbar on the right edge (no horizontal bar).
 * - When scrolling or idle, the car drives along the vertical scrollbar track.
 * - Whenever the user uses the cursor on the page (moving, clicking, selecting text),
 *   the car launches from the vertical scrollbar into the page and acts as the cursor
 *   with an aligned road + twin tire track following behind it.
 */
export const CarCursorTrack: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);

  const lastScrollYRef = useRef(0);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollDir, setScrollDir] = useState<'down' | 'up'>('down');
  const [isScrolling, setIsScrolling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const scrollToClientY = useCallback((clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const usableHeight = Math.max(1, rect.height);
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / usableHeight));
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    window.scrollTo({
      top: ratio * Math.max(0, docHeight),
      behavior: 'auto',
    });
  }, []);

  const handleScrollbarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = true;
    setIsDragging(true);
    scrollToClientY(e.clientY);
  };

  useEffect(() => {
    if (!isDragging) return;
    const onPointerMove = (e: PointerEvent) => {
      scrollToClientY(e.clientY);
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isDragging, scrollToClientY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') || null;

    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const getScrollProgress = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      return docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    };

    const getScrollbarCarPos = () => {
      const pct = getScrollProgress();
      const clamped = Math.max(0.025, Math.min(0.975, pct));
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        return {
          x: rect.left + rect.width * 0.5,
          y: rect.top + clamped * rect.height,
        };
      }
      return {
        x: window.innerWidth - 22,
        y: 8 + clamped * Math.max(1, window.innerHeight - 16),
      };
    };

    let dir: 'down' | 'up' = 'down';
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let lastMouseX = targetX;
    let lastMouseY = targetY;
    let lastScrollTime = 0;

    const initialPos = getScrollbarCarPos();
    let curX = initialPos.x;
    let curY = initialPos.y;
    let curAngle = Math.PI / 2;
    let lastSampleX = curX;
    let lastSampleY = curY;

    let isCursorMode = false;
    let isEnteringFromBar = false;
    let cursorIdleTimer: number | null = null;

    const MAX_POINTS = 320;
    const MAX_AGE = 150;
    const MIN_SAMPLE_DIST = 4.5;
    const HALF_TRACK = 5.6;
    const trail: TrailPoint[] = [];

    const pushTrailPoint = (x: number, y: number) => {
      const stepDx = x - lastSampleX;
      const stepDy = y - lastSampleY;
      const stepDist = Math.hypot(stepDx, stepDy);
      if (stepDist < MIN_SAMPLE_DIST) return;

      const pathAngle = Math.atan2(stepDy, stepDx);
      trail.push({
        x,
        y,
        nx: -Math.sin(pathAngle),
        ny: Math.cos(pathAngle),
        age: 0,
      });
      lastSampleX = x;
      lastSampleY = y;

      if (trail.length > MAX_POINTS) {
        trail.shift();
      }
    };

    const returnToScrollbar = () => {
      isCursorMode = false;
      isEnteringFromBar = false;
      document.documentElement.classList.remove('car-cursor-active');
      if (cursorIdleTimer !== null) {
        window.clearTimeout(cursorIdleTimer);
        cursorIdleTimer = null;
      }
    };

    const bumpCursorIdle = () => {
      if (cursorIdleTimer !== null) {
        window.clearTimeout(cursorIdleTimer);
      }
      cursorIdleTimer = window.setTimeout(() => {
        returnToScrollbar();
      }, 2600);
    };

    const enterCursorMode = (x: number, y: number) => {
      if (!isFinePointer || isDraggingRef.current) return;
      targetX = x;
      targetY = y;
      if (!isCursorMode) {
        const barPos = getScrollbarCarPos();
        curX = barPos.x;
        curY = barPos.y;
        lastSampleX = curX;
        lastSampleY = curY;
        isCursorMode = true;
        isEnteringFromBar = true;
        document.documentElement.classList.add('car-cursor-active');
      }
      bumpCursorIdle();
    };

    lastScrollYRef.current = window.scrollY;
    setScrollProgress(getScrollProgress());

    const onScroll = () => {
      const currentY = window.scrollY;
      const pct = getScrollProgress();

      if (currentY > lastScrollYRef.current + 0.5) {
        dir = 'down';
        setScrollDir('down');
      } else if (currentY < lastScrollYRef.current - 0.5) {
        dir = 'up';
        setScrollDir('up');
      }
      lastScrollYRef.current = currentY;
      lastScrollTime = performance.now();

      setScrollProgress(pct);
      setIsScrolling(true);

      // Return the car to the vertical scrollbar so it crosses the scrollbar track as you scroll
      returnToScrollbar();

      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      scrollIdleTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 450);
    };

    const isInsideScrollbar = (target: EventTarget | null) => {
      const el = target as Node | null;
      return Boolean(el && trackRef.current?.contains(el));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (isInsideScrollbar(e.target)) return;
      enterCursorMode(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current || isInsideScrollbar(e.target)) return;

      const moveSinceLast = Math.hypot(e.clientX - lastMouseX, e.clientY - lastMouseY);
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;

      // Ignore tiny mouse jitter immediately after a scroll event
      const justScrolled = performance.now() - lastScrollTime < 220;
      if (justScrolled && moveSinceLast < 6) return;

      if (!isCursorMode && moveSinceLast < 3) return;

      enterCursorMode(e.clientX, e.clientY);
      if (isCursorMode && !isEnteringFromBar) {
        pushTrailPoint(e.clientX, e.clientY);
      }

      const targetEl = e.target as HTMLElement | null;
      const interactive = Boolean(
        targetEl?.closest('button, a, select, input, textarea, label, [role="button"]')
      );
      setIsHoveringInteractive(interactive);
    };

    const onMouseLeave = () => {
      returnToScrollbar();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    let rafId = 0;

    const tick = () => {
      if (isCursorMode) {
        if (isEnteringFromBar) {
          const dx = targetX - curX;
          const dy = targetY - curY;
          const dist = Math.hypot(dx, dy);

          if (dist <= 6) {
            curX = targetX;
            curY = targetY;
            isEnteringFromBar = false;
          } else {
            curX += dx * 0.34;
            curY += dy * 0.34;
            const entryAngle = Math.atan2(dy, dx);
            let diff = entryAngle - curAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            curAngle += diff * 0.5;
          }
          pushTrailPoint(curX, curY);
        } else {
          const moveDx = targetX - curX;
          const moveDy = targetY - curY;
          const moveDist = Math.hypot(moveDx, moveDy);
          curX = targetX;
          curY = targetY;

          if (moveDist >= 1.5) {
            const targetAngle = Math.atan2(moveDy, moveDx);
            let diff = targetAngle - curAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            curAngle += diff * 0.5;
          }
        }
      } else {
        // Car stays inside the vertical scrollbar and crosses the vertical track on scroll
        const barPos = getScrollbarCarPos();
        curX += (barPos.x - curX) * 0.35;
        curY += (barPos.y - curY) * 0.35;
        const targetBarAngle = dir === 'up' ? -Math.PI / 2 : Math.PI / 2;
        let diff = targetBarAngle - curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        curAngle += diff * 0.3;
      }

      if (carRef.current) {
        carRef.current.style.opacity = '1';
        const deg = (curAngle * 180) / Math.PI;
        carRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-44.4%, -50%) rotate(${deg.toFixed(1)}deg)`;
      }

      // Render smooth quadratic-curve road bed + aligned twin tire tracks behind the cursor car
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].age += 1;
          if (trail[i].age > MAX_AGE) {
            trail.splice(i, 1);
          }
        }

        if (trail.length > 3) {
          for (let i = 0; i < trail.length; i++) {
            const prev = trail[Math.max(0, i - 1)];
            const next = trail[Math.min(trail.length - 1, i + 1)];
            const tx = next.x - prev.x;
            const ty = next.y - prev.y;
            const len = Math.hypot(tx, ty);
            if (len > 0.001) {
              trail[i].nx = -ty / len;
              trail[i].ny = tx / len;
            }
          }

          const BUCKETS = 8;
          const total = trail.length - 1;
          for (let b = 0; b < BUCKETS; b++) {
            const startIdx = Math.max(1, Math.floor((b / BUCKETS) * total));
            const endIdx =
              b === BUCKETS - 1
                ? total
                : Math.min(total, Math.floor(((b + 1) / BUCKETS) * total));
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

              for (let i = startIdx; i < endIdx; i++) {
                const curr = trail[i];
                const next = trail[i + 1];
                const cx = curr.x + curr.nx * offsetSide;
                const cy = curr.y + curr.ny * offsetSide;
                const mx = (cx + next.x + next.nx * offsetSide) * 0.5;
                const my = (cy + next.y + next.ny * offsetSide) * 0.5;
                ctx.quadraticCurveTo(cx, cy, mx, my);
              }

              if (endIdx === total) {
                const last = trail[total];
                ctx.lineTo(last.x + last.nx * offsetSide, last.y + last.ny * offsetSide);
              }

              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = lineWidth;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.stroke();
              ctx.restore();
            };

            drawSmoothBucket(0, `rgba(14, 165, 233, ${0.16 * life})`, 15);
            drawSmoothBucket(HALF_TRACK, `rgba(22, 75, 145, ${0.38 * life})`, 1.6);
            drawSmoothBucket(-HALF_TRACK, `rgba(22, 75, 145, ${0.38 * life})`, 1.6);
            drawSmoothBucket(0, `rgba(255, 255, 255, ${0.9 * life})`, 1.4, true);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      returnToScrollbar();
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isFinePointer]);

  const pctDisplay = Math.round(scrollProgress * 100);
  const clampedPct = Math.max(2.5, Math.min(97.5, scrollProgress * 100));

  return (
    <>
      {/* 1. Vertical Car Scrollbar (Right Edge) */}
      <div
        ref={trackRef}
        role="scrollbar"
        aria-label="Page scroll car track"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pctDisplay}
        onPointerDown={handleScrollbarPointerDown}
        className={`fixed top-2 bottom-2 right-1.5 z-[9997] w-8 rounded-full bg-[#EFF6FF]/85 backdrop-blur-sm border border-[#BFDBFE] shadow-sm select-none group ${
          isDragging ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
      >
        {/* Full road lane background dashed center line */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-[1.5px] opacity-35"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, #164B91 0px, #164B91 6px, transparent 6px, transparent 14px)',
          }}
        />

        {/* Driven vertical road + tire tracks from top down to the current scroll position */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 rounded-t-full overflow-hidden pointer-events-none transition-[opacity] duration-200"
          style={{
            height: `${clampedPct}%`,
            opacity: isScrolling || isDragging ? 1 : 0.8,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#0EA5E9]/15 via-[#0EA5E9]/25 to-[#0EA5E9]/35" />
          <div
            className="absolute top-2 bottom-0 w-[1.8px] rounded-full bg-[#164B91]/45"
            style={{ left: 'calc(50% - 5.6px)' }}
          />
          <div
            className="absolute top-2 bottom-0 w-[1.8px] rounded-full bg-[#164B91]/45"
            style={{ left: 'calc(50% + 4px)' }}
          />
          <div
            className="absolute left-1/2 -translate-x-1/2 top-2 bottom-0 w-[1.5px]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(255,255,255,0.95) 0px, rgba(255,255,255,0.95) 7px, transparent 7px, transparent 14px)',
            }}
          />
        </div>

        {/* Scroll % badge while scrolling, dragging, or hovering the scrollbar */}
        <span
          aria-hidden="true"
          className={`absolute right-10 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#0B192C]/90 text-white font-mono text-[10px] font-semibold whitespace-nowrap shadow pointer-events-none transition-opacity duration-150 ${
            isScrolling || isDragging
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100'
          }`}
          style={{ top: `${clampedPct}%` }}
        >
          {pctDisplay}% {scrollDir === 'up' ? '▲' : '▼'}
        </span>
      </div>

      {/* 2. Page Track Canvas + Steerable Car (lives in vertical scrollbar, drives into page on cursor use) */}
      {isFinePointer && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9998]"
        />
      )}
      <div
        ref={carRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      >
        <svg
          width={isHoveringInteractive ? '36' : '34'}
          height="22"
          viewBox="0 0 36 22"
          fill="none"
          className="drop-shadow-[0_3px_6px_rgba(22,75,145,0.35)] transition-transform duration-150"
        >
          <path d="M29 6 L36 2 L36 20 L29 16 Z" fill="url(#headlightGrad)" />
          <defs>
            <linearGradient
              id="headlightGrad"
              x1="29"
              y1="11"
              x2="36"
              y2="11"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect
            x="3"
            y="3.5"
            width="26"
            height="15"
            rx="6"
            fill={isHoveringInteractive || isScrolling || isDragging ? '#0EA5E9' : '#164B91'}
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
          <rect
            x="11.2"
            y="6.8"
            width="3.5"
            height="8.4"
            rx="1.2"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
          <circle cx="27.2" cy="6.2" r="1.1" fill="#E0F2FE" />
          <circle cx="27.2" cy="15.8" r="1.1" fill="#E0F2FE" />
          <circle cx="18" cy="11" r="1.2" fill="#38BDF8" />
        </svg>
      </div>
    </>
  );
};
