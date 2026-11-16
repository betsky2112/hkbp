'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface NavLinkItem {
  id: string;
  href: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'hero', href: '#hero', label: 'Tema & Jadwal' },
  { id: 'panitia', href: '#panitia', label: 'Panitia' },
  { id: 'pengesahan', href: '#pengesahan', label: 'Pengesahan' },
  { id: 'donasi', href: '#donasi', label: 'Sumbangan' },
  { id: 'ucapan', href: '#ucapan', label: 'Ucapan' },
];

export interface FloatingNavProps {
  visible: boolean;
}

/**
 * Floating frosted-glass pill navigation bar spaced from top/side viewport edges (top-4 inset-x-4)
 * with IntersectionObserver active section highlighting and 44px touch targets.
 */
export const FloatingNav: React.FC<FloatingNavProps> = ({ visible }) => {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    if (!visible || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 },
    );

    for (const link of NAV_LINKS) {
      const el = document.getElementById(link.id);
      if (el) {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <nav
      aria-label="Navigasi bagian undangan"
      className="fixed inset-x-4 top-4 z-30 mx-auto max-w-2xl rounded-full border border-amber-300/35 bg-slate-950/85 px-2.5 py-1 shadow-xl backdrop-blur-md"
    >
      <div className="no-scrollbar flex items-center justify-start gap-1 overflow-x-auto sm:justify-center">
        <Sparkles
          className="ml-1.5 mr-1 hidden h-4 w-4 shrink-0 text-amber-300 sm:inline"
          aria-hidden="true"
        />
        {NAV_LINKS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'location' : undefined}
              className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-full px-3.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-sm ${
                isActive
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-amber-100/90 hover:bg-white/10 hover:text-amber-200'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default FloatingNav;
