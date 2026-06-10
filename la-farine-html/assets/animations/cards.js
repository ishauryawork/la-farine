import { gsap } from 'gsap';

export function animateCards(selector = '.card') {
  const cards = document.querySelectorAll(selector);
  if (!cards.length) return;

  gsap.set(cards, { opacity: 0, y: 30 });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: i * 0.1,
          ease: 'power2.out',
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => observer.observe(card));
}
