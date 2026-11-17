'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  opacity: number;
}

const FESTIVE_COLORS = [
  '#F59E0B', // gold
  '#FDE68A', // light gold
  '#7F1D1D', // crimson
  '#047857', // emerald
  '#1E3A8A', // navy
  '#FFFDF9', // ivory
];

export interface FestiveConfettiProps {
  active: boolean;
  durationMs?: number;
  onComplete?: () => void;
}

/**
 * Lightweight, zero-dependency canvas confetti for Christmas celebration moments.
 */
export const FestiveConfetti: React.FC<FestiveConfettiProps> = ({
  active,
  durationMs = 3200,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let animationId: number;
    const startTime = Date.now();

    const resize = (): void => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = Array.from({ length: 65 }, () => {
      const angle = (Math.random() * Math.PI) / 2 + Math.PI / 4;
      const speed = Math.random() * 8 + 4;
      return {
        x: canvas.width / 2 + (Math.random() - 0.5) * 120,
        y: canvas.height * 0.55,
        size: Math.random() * 8 + 4,
        color: FESTIVE_COLORS[Math.floor(Math.random() * FESTIVE_COLORS.length)] ?? '#F59E0B',
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.sin(angle) * speed - 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        opacity: 1,
      };
    });

    const render = (): void => {
      const elapsed = Date.now() - startTime;
      if (elapsed > durationMs) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onComplete?.();
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25; // gravity
        p.vx *= 0.98; // air resistance
        p.rotation += p.vRot;

        if (elapsed > durationMs - 800) {
          p.opacity = Math.max(0, (durationMs - elapsed) / 800);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
        ctx.restore();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationId);
      if (canvas) {
        const c = canvas.getContext('2d');
        c?.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [active, durationMs, onComplete]);

  if (!active) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      aria-hidden="true"
    />
  );
};

export default FestiveConfetti;
