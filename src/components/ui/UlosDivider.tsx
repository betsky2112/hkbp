import React from 'react';

interface UlosDividerProps {
  variant?: 'light' | 'dark';
  label?: string;
}

/**
 * Clean Batak Gorga/Ulos-inspired geometric divider with Bethlehem star motif.
 */
export const UlosDivider: React.FC<UlosDividerProps> = ({
  variant = 'light',
  label,
}) => {
  const strokeColor = variant === 'dark' ? '#FDE68A' : '#B45309';
  const lineClass =
    variant === 'dark' ? 'bg-amber-300/30' : 'bg-amber-700/25';
  const textClass =
    variant === 'dark' ? 'text-amber-200' : 'text-amber-900';

  return (
    <div
      className="flex w-full items-center justify-center gap-2.5 py-1.5 sm:gap-3"
      aria-hidden="true"
    >
      <div className={`h-px flex-1 ${lineClass}`} />
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <svg
          width="24"
          height="12"
          viewBox="0 0 28 14"
          fill="none"
          className="shrink-0"
        >
          <path
            d="M1 7L7 2L14 7L7 12L1 7Z"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
          <path
            d="M14 7L21 2L27 7L21 12L14 7Z"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
        </svg>
        {label ? (
          <span
            className={`text-center text-[11px] font-bold uppercase tracking-[0.14em] sm:text-xs sm:tracking-[0.2em] ${textClass}`}
          >
            {label}
          </span>
        ) : (
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className="shrink-0"
          >
            <path
              d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
              fill={strokeColor}
            />
          </svg>
        )}
        <svg
          width="24"
          height="12"
          viewBox="0 0 28 14"
          fill="none"
          className="shrink-0"
        >
          <path
            d="M1 7L7 2L14 7L7 12L1 7Z"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
          <path
            d="M14 7L21 2L27 7L21 12L14 7Z"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
        </svg>
      </div>
      <div className={`h-px flex-1 ${lineClass}`} />
    </div>
  );
};

export default UlosDivider;
