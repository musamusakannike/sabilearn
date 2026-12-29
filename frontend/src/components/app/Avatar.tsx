'use client';

import React, { useState } from 'react';
import { displayName, initials } from '@/lib/person';

type Person = { name?: string; firstName?: string; lastName?: string; avatar?: string } | null | undefined;

/** The person's photo, or their initials when there is none or it fails to load. */
export default function Avatar({ person, size = 40, className = '' }: { person: Person; size?: number; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const src = person?.avatar && person.avatar !== failed ? person.avatar : null;
  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--ink-900) font-semibold text-white ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(14, size * 0.36) }}
      aria-hidden="true"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          title={displayName(person)}
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className="size-full object-cover"
        />
      ) : (
        initials(person)
      )}
    </span>
  );
}
