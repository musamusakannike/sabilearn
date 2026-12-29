import React from 'react';
import PublicShell, { PublicTitle } from './PublicShell';

export default function LegalPage({ title, jsonLd, children }: { title: string; jsonLd: object; children: React.ReactNode }) {
  return (
    <PublicShell narrow jsonLd={jsonLd}>
      <PublicTitle>{title}</PublicTitle>
      <div className="prose-sabi mt-10 text-lg">{children}</div>
    </PublicShell>
  );
}
