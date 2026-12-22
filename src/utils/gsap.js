import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// Prevent scroll-trigger jitter when mobile browser address bars collapse/expand
ScrollTrigger.config({ ignoreMobileResize: true });

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Reusable mobile-optimized GSAP ScrollTrigger reveal hook.
 * Annotate elements inside `containerRef` with:
 *  - `data-reveal`: fades & glides up individually when scrolled into view
 *  - `data-stagger` + child `data-stagger-item`: staggers card grids smoothly
 */
export function useGsapReveal(containerRef, deps = []) {
  useEffect(() => {
    const el = containerRef?.current;
    if (!el || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const singles = gsap.utils.toArray('[data-reveal]');
      singles.forEach((node) => {
        gsap.fromTo(
          node,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: node,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      const groups = gsap.utils.toArray('[data-stagger]');
      groups.forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 22, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
