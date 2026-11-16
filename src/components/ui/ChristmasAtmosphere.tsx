'use client';

import React from 'react';

interface SnowFlakeSpec {
  left: string;
  size: number;
  duration: number;
  delay: number;
  isGold?: boolean;
}

const SNOWFLAKES: SnowFlakeSpec[] = [
  { left: '8%', size: 3.5, duration: 13, delay: 0 },
  { left: '19%', size: 4.5, duration: 15, delay: 2.2, isGold: true },
  { left: '33%', size: 3, duration: 11.5, delay: 1.4 },
  { left: '47%', size: 4.5, duration: 14.5, delay: 0.6, isGold: true },
  { left: '62%', size: 3.5, duration: 12.5, delay: 3.0 },
  { left: '75%', size: 4, duration: 14, delay: 1.8, isGold: true },
  { left: '88%', size: 3.5, duration: 12, delay: 2.6 },
];

interface ChristmasSnowfallProps {
  className?: string;
}

/**
 * Restrained, lightweight snowfall overlay for dark Christmas sections.
 * Disabled automatically when prefers-reduced-motion is active.
 */
export const ChristmasSnowfall: React.FC<ChristmasSnowfallProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className="christmas-snowflake absolute -top-4 rounded-full"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            backgroundColor: flake.isGold
              ? 'rgba(253, 230, 138, 0.55)'
              : 'rgba(255, 255, 255, 0.45)',
            boxShadow: flake.isGold
              ? '0 0 6px rgba(245, 158, 11, 0.45)'
              : '0 0 4px rgba(255, 255, 255, 0.3)',
            animation: `christmas-snow ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
};

export default ChristmasSnowfall;
