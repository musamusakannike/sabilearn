'use client';

import React from 'react';
import { useTrack } from '@/context/TrackContext';

interface TrackSwitcherProps {
  className?: string;
  size?: 'sm' | 'md';
}

export default function TrackSwitcher({ className = '', size = 'md' }: TrackSwitcherProps) {
  const { track, setTrack } = useTrack();

  const isSmall = size === 'sm';

  return (
    <div
      role="group"
      aria-label="Track switcher"
      className={`inline-flex items-center rounded-full bg-(--surface-sunken) p-1 ${className}`}
    >
      {/* Tech Track Button */}
      <button
        type="button"
        onClick={() => setTrack('tech')}
        className={`flex cursor-pointer items-center gap-1.5 rounded-full font-medium transition-colors duration-100 ${
          isSmall ? 'min-h-11 px-3 text-sm' : 'min-h-11 px-4 text-base'
        } ${
          track === 'tech'
            ? 'bg-(--ink-900) text-white'
            : 'text-(--ink-700) hover:text-(--ink-900)'
        }`}
        aria-pressed={track === 'tech'}
      >
        <span>Tech Skills</span>
      </button>

      {/* Academic Hub Button */}
      <button
        type="button"
        onClick={() => setTrack('academic')}
        className={`flex cursor-pointer items-center gap-1.5 rounded-full font-medium transition-colors duration-100 ${
          isSmall ? 'min-h-11 px-3 text-sm' : 'min-h-11 px-4 text-base'
        } ${
          track === 'academic'
            ? 'bg-(--ink-900) text-white'
            : 'text-(--ink-700) hover:text-(--ink-900)'
        }`}
        aria-pressed={track === 'academic'}
      >
        <span>Academic Hub</span>
      </button>
    </div>
  );
}
