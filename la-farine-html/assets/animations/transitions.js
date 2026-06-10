import { gsap } from 'gsap';

export function animateSections() {
  const sections = document.querySelectorAll('.section');
  if (!sections.length) return;

  gsap.set(sections, { opacity: 0, y: 40 });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  sections.forEach(section => observer.observe(section));
}
