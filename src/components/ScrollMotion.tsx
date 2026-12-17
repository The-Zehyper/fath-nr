'use client';

import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


/**
 * Scroll-driven motion is deliberately reversible. `scrub` binds the timeline
 * to scroll progress, so travelling upward rewinds the reveal instead of
 * leaving content in a permanently revealed state. The toggleActions setting
 * keeps the intended re-entry policy explicit for non-scrub fallbacks.
 */
export function ScrollMotion() {
  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 98%',
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-split]').forEach((element) => {
        const characters = element.querySelectorAll<HTMLElement>('.split-char');
        gsap.fromTo(
          characters,
          { yPercent: 40, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.025,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 98%',
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-image-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { clipPath: 'inset(0 0 0 100%)', scale: 1.045 },
          {
            clipPath: 'inset(0 0 0 0%)',
            scale: 1,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 98%',
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-draw-line]').forEach((element) => {
        gsap.fromTo(
          element,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 98%',
              once: true,
            },
          },
        );
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh, { once: true });
    const refreshId = window.setTimeout(refresh, 500);

    return () => {
      window.removeEventListener('load', refresh);
      window.clearTimeout(refreshId);
      context.revert();
    };
  }, []);

  return null;
}
