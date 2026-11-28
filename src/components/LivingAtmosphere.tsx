import React, { useEffect, useRef } from 'react';
import { getAqiMeta } from '../utils/aqi';

interface LivingAtmosphereProps {
  aqi: number;
  compact?: boolean;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

/**
 * LivingAtmosphere — AERIS's signature visual.
 * Lightweight canvas + soft organic SVG waves that respond gently to AQI severity
 * without heavy 3D, lag, or distracting cyberpunk effects.
 */
export const LivingAtmosphere: React.FC<LivingAtmosphereProps> = ({ aqi, compact = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = getAqiMeta(aqi);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    const parentEl = canvas.parentElement;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && parentEl
        ? new ResizeObserver(() => resize())
        : null;
    if (resizeObserver && parentEl) {
      resizeObserver.observe(parentEl);
    }

    const count = compact ? Math.round(meta.particleDensity * 0.55) : meta.particleDensity;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: ((i * 73) % 100) * 0.01 * (width || 600),
      y: ((i * 41) % 100) * 0.01 * (height || 400),
      r: 1.4 + (i % 4) * 0.85,
      vx: (0.18 + (i % 5) * 0.07) * meta.particleSpeed,
      vy: (-0.08 + ((i % 3) - 1) * 0.06) * meta.particleSpeed,
      alpha: 0.16 + (i % 5) * 0.07,
      phase: i * 0.65,
    }));

    let tick = 0;

    const renderFrame = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy + Math.sin(tick + p.phase) * 0.12;
          if (p.x > width + 12) p.x = -12;
          if (p.x < -12) p.x = width + 12;
          if (p.y > height + 12) p.y = -12;
          if (p.y < -12) p.y = height + 12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = meta.accentHex;
        ctx.globalAlpha = p.alpha;
        ctx.fill();

        // Subtle soft halo on larger particles
        if (p.r > 2.6) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = meta.ringColor;
          ctx.globalAlpha = p.alpha * 0.2;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [aqi, compact, meta.accentHex, meta.particleDensity, meta.particleSpeed, meta.ringColor]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {/* Ambient soft radial organic clouds reacting to air quality */}
      <div
        className="absolute -right-24 -top-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${meta.softBgHex} 0%, rgba(247,247,241,0) 72%)`,
          opacity: 0.92,
        }}
      />
      <div
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${meta.ringColor}33 0%, rgba(247,247,241,0) 70%)`,
        }}
      />

      {/* Gentle atmospheric SVG waves */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-36 w-full opacity-45"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
      >
        <path
          d="M0,96 C220,40 420,145 640,95 C860,45 1030,120 1200,72 L1200,180 L0,180 Z"
          fill={meta.softBgHex}
        />
        <path
          d="M0,128 C280,82 520,165 790,118 C980,86 1110,136 1200,116 L1200,180 L0,180 Z"
          fill={meta.ringColor}
          fillOpacity="0.14"
        />
      </svg>

      {/* Lightweight drifting particle layer */}
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
};
