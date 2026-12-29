'use client';

import { useEffect } from 'react';

/**
 * All scroll motion for the landing page, attached to data attributes so the
 * sections stay server-rendered and readable without JavaScript.
 *
 * GSAP and Lenis load after the page is usable, and not at all when the
 * visitor asks for reduced motion.
 *
 * data-stage + data-depth   the page's one parallax scene
 * data-pin + data-track     the page's one horizontal scene (desktop)
 * data-cover                exercise books slide into place
 * data-run + data-output    code output appears once
 * data-wordmark             footer wordmark rises
 */
export default function LandingMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive = true;
    let stop: (() => void) | undefined;
    const load = async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ]);
      await document.fonts?.ready;
      if (alive) stop = start(gsap, ScrollTrigger, Lenis);
    };
    void load().catch(() => {
      // The page is complete without motion.
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  return null;
}

function start(
  gsap: typeof import('gsap').gsap,
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger,
  Lenis: typeof import('lenis').default
) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Touch screens already scroll smoothly.
    const lenis = window.matchMedia('(pointer: fine)').matches ? new Lenis({ anchors: true }) : null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const stage = document.querySelector<HTMLElement>('[data-stage]');
    stage?.querySelectorAll<HTMLElement>('[data-depth]').forEach((layer) => {
      gsap.to(layer, {
        y: () => Number(layer.dataset.depth) * -stage.offsetHeight,
        ease: 'none',
        scrollTrigger: { trigger: stage, start: 'top 60%', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    });

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis?.destroy();
    };
  });

  // Created in page order: the pinned scene changes the position of everything after it.
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 640px)', () => {
    const section = document.querySelector<HTMLElement>('[data-pin]');
    const track = section?.querySelector<HTMLElement>('[data-track]');
    if (!section || !track) return;
    const region = track.parentElement!;
    const distance = () => track.scrollWidth - window.innerWidth;
    region.scrollLeft = 0;
    section.classList.add('is-pinned');
    region.removeAttribute('tabindex');
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true },
    });
    return () => {
      section.classList.remove('is-pinned');
      region.setAttribute('tabindex', '0');
    };
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const covers = document.querySelector('[data-covers]');
    if (covers && window.innerWidth >= 1024) {
      gsap.from(covers.querySelectorAll('[data-cover]'), {
        x: (i) => (i % 2 ? 140 : -140),
        y: 60,
        rotation: (i) => (i % 2 ? 5 : -5),
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.07,
        scrollTrigger: { trigger: covers, start: 'top 85%', once: true },
      });
    }

    const run = document.querySelector('[data-run]');
    if (run) {
      gsap.from(run.querySelectorAll('[data-output]'), {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.5,
        ease: 'power2.out',
        stagger: 0.35,
        scrollTrigger: { trigger: run, start: 'bottom 90%', once: true },
      });
    }

    const wordmark = document.querySelector('[data-wordmark]');
    if (wordmark) {
      gsap.from(wordmark, {
        yPercent: 60,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: wordmark.parentElement, start: 'top 95%', once: true },
      });
    }
  });

  // The pinned scene adds height, so a link such as /#pricing has to be settled again.
  ScrollTrigger.refresh();
  if (window.location.hash.length > 1 && window.scrollY > 0) {
    const target = document.getElementById(window.location.hash.slice(1));
    requestAnimationFrame(() => requestAnimationFrame(() => target?.scrollIntoView({ behavior: 'instant' })));
  }

  return () => mm.revert();
}
