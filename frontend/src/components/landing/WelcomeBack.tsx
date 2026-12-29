'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Pulls in the auth store and Firebase, so only people with a saved session download it.
const ContinueToDashboardPrompt = dynamic(() => import('@/components/ui/ContinueToDashboardPrompt'), { ssr: false });

export default function WelcomeBack() {
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setHasSession(Boolean(localStorage.getItem('sabilearn_token'))));
  }, []);

  return hasSession ? <ContinueToDashboardPrompt /> : null;
}
