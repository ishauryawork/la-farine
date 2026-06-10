import { gsap } from 'gsap';

export function animateGallery() {
  const items = document.querySelectorAll('.gallery__item');
  if (!items.length) return;

  gsap.set(items, { opacity: 0, scale: 0.9 });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          delay: (i % 4) * 0.08,
          ease: 'back.out(1.2)',
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  items.forEach(item => observer.observe(item));
}
