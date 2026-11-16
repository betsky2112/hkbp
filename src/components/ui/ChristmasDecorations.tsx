import React from 'react';

interface DecorationProps {
  className?: string;
}

/**
 * Minimalist Bethlehem Star crest used as a serene focal symbol for sacred Christmas headings.
 */
export const BethlehemStarMark: React.FC<DecorationProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
        <circle cx="21" cy="21" r="18" fill="#F59E0B" fillOpacity="0.12" />
        <path
          d="M21 3 L23.4 17.6 L37 21 L23.4 24.4 L21 39 L18.6 24.4 L5 21 L18.6 17.6 Z"
          fill="#FDE68A"
        />
        <circle cx="21" cy="21" r="2.6" fill="#F59E0B" />
      </svg>
    </div>
  );
};

/**
 * Delicate minimal pine & holly berry corner accent to frame editorial cards cleanly without clutter.
 */
export const MinimalPineCorner: React.FC<DecorationProps & { flip?: boolean }> = ({
  className = '',
  flip = false,
}) => {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      fill="none"
      className={`${flip ? '-scale-x-100' : ''} pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M6 8 C15 5, 24 10, 27 18 C18 20, 10 16, 6 8 Z"
        fill="#166534"
        fillOpacity="0.82"
      />
      <path
        d="M8 20 C16 16, 26 20, 32 28 C23 30, 13 27, 8 20 Z"
        fill="#15803D"
        fillOpacity="0.72"
      />
      <circle cx="12" cy="14" r="3" fill="#DC2626" />
      <circle cx="17" cy="12" r="2.5" fill="#B91C1C" />
    </svg>
  );
};

/**
 * Smooth warm-ivory wave dividing the deep Christmas hero from the parchment body.
 */
export const FestiveWaveTransition: React.FC = () => {
  return (
    <div
      className="pointer-events-none relative -mt-1 w-full overflow-hidden leading-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        className="h-8 w-full sm:h-12"
      >
        <path
          d="M0,26 C300,62 600,6 900,38 C1050,52 1140,34 1200,28 L1200,64 L0,64 Z"
          fill="#FFFDF9"
        />
      </svg>
    </div>
  );
};
