import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
  size: number;
  delay: number;
}

const BURST_COLORS = ['#a855f7', '#6366f1', '#38bdf8', '#c084fc', '#22c55e'];

export const ConfettiBurst: React.FC<{ triggerKey: number }> = ({ triggerKey }) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (triggerKey <= 0) return;

    const generated: Particle[] = Array.from({ length: 18 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
      const distance = 42 + Math.random() * 58;
      return {
        id: triggerKey * 100 + i,
        tx: `${Math.cos(angle) * distance}px`,
        ty: `${Math.sin(angle) * distance - 18}px`,
        rot: `${(Math.random() - 0.5) * 260}deg`,
        color: BURST_COLORS[i % BURST_COLORS.length],
        size: 5 + Math.floor(Math.random() * 4),
        delay: Math.floor(Math.random() * 60),
      };
    });

    setParticles(generated);
    const timer = window.setTimeout(() => setParticles([]), 800);
    return () => window.clearTimeout(timer);
  }, [triggerKey]);

  if (particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center z-20"
    >
      <div className="relative w-0 h-0">
        {particles.map((p) => (
          <span
            key={p.id}
            className="confetti-particle absolute block rounded-[2px]"
            style={
              {
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                animationDelay: `${p.delay}ms`,
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
