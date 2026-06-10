import { gsap } from 'gsap';

export function animateHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.hero__eyebrow', { opacity: 0, y: 20, duration: 0.6 })
    .from('.hero__h1', { opacity: 0, y: 30, duration: 0.8 }, '-=0.3')
    .from('.hero__sub', { opacity: 0, y: 20, duration: 0.6 }, '-=0.4')
    .from('.hero__cta', { opacity: 0, y: 20, duration: 0.5 }, '-=0.3')
    .from('.hero__img', { opacity: 0, scale: 0.95, duration: 0.8 }, '-=0.6');
}
