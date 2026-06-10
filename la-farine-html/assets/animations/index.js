import { gsap } from 'gsap';
import { animateHero } from './hero.js';
import { animateCards } from './cards.js';
import { animateGallery } from './gallery.js';
import { animateSections } from './transitions.js';

function respectsReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initAnimations() {
  if (respectsReducedMotion()) return;

  const page = document.body.dataset.page || 'home';

  if (page === 'home' || page === 'index') {
    animateHero();
  }

  animateSections();
  animateCards();
  animateGallery();
}
