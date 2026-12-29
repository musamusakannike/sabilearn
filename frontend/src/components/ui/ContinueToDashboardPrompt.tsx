'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Dialog from '@/components/app/Dialog';
import { LizardHead } from '@/components/landing/art/Lizard';
import { useAuthStore } from '@/store/auth.store';

export default function ContinueToDashboardPrompt() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    queueMicrotask(() => setOpen(true));
  }, [isAuthenticated]);

  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      title={user?.firstName ? `Welcome back, ${user.firstName}` : 'Welcome back'}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
            Stay here
          </button>
          <button type="button" className="btn btn-gold" onClick={() => router.push('/dashboard')}>
            Go to my courses
          </button>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <LizardHead className="w-16 shrink-0" />
        <p>You are already logged in.</p>
      </div>
    </Dialog>
  );
}
