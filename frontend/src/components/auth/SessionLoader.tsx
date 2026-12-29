'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

/** Reads the saved session once, right after the first render. */
export default function SessionLoader() {
  const hydrate = useAuthStore((state) => state.hydrate);
  useEffect(hydrate, [hydrate]);
  return null;
}
