import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

/** Frame for public pages: menu, content, footer. `active` is the menu label to mark. */
export default function PublicShell({ active, jsonLd, narrow, children }: { active?: string; jsonLd?: object | object[]; narrow?: boolean; children: React.ReactNode }) {
  return (
    <div className="redesign flex min-h-dvh flex-col bg-(--surface-page) font-text text-(--ink-700)">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />}
      <Navbar active={active} />
      <main className={`mx-auto w-full flex-1 px-5 pt-8 pb-20 sm:px-8 sm:pt-12 lg:pb-28 ${narrow ? 'max-w-4xl' : 'max-w-[1360px]'}`}>{children}</main>
      <Footer />
    </div>
  );
}

/** The one big heading on a public page. */
export const PublicTitle = ({ children }: { children: React.ReactNode }) => (
  <h1 className="max-w-4xl font-headline text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.04em] wrap-anywhere text-(--ink-900)">{children}</h1>
);
