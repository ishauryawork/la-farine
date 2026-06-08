// La Farine — Shared JS (nav, FAQ, category filtering)
(function () {
  // Nav scroll shadow
  const nav = document.querySelector('.nav');
  const announce = document.querySelector('.announce');
  if (nav) {
    if (announce) nav.classList.add('nav--with-announce');
    const onScroll = () => {
      if (window.scrollY > 10) nav.classList.add('nav--scrolled');
      else nav.classList.remove('nav--scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile drawer
  const burger = document.querySelector('.nav__burger');
  const drawer = document.querySelector('.nav__drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => drawer.classList.toggle('nav__drawer--open'));
  }

  // FAQ accordion
  document.querySelectorAll('.faq__item').forEach((item) => {
    const q = item.querySelector('.faq__q');
    if (q) q.addEventListener('click', () => item.classList.toggle('faq__item--open'));
  });

  // Category tabs
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = group.querySelectorAll('.tab');
    const target = document.querySelector(group.dataset.tabs);
    if (!target) return;
    tabs.forEach((t) => {
      t.addEventListener('click', () => {
        tabs.forEach((x) => x.classList.remove('tab--active'));
        t.classList.add('tab--active');
        const cat = t.dataset.cat;
        target.querySelectorAll('[data-cat]').forEach((card) => {
          if (cat === 'All' || card.dataset.cat === cat) card.style.display = '';
          else card.style.display = 'none';
        });
      });
    });
  });

  // Gallery filter (uses data-tabs pattern via .tabs and .gallery items with data-cat)
  document.querySelectorAll('.gallery').forEach((g) => {
    const tabsWrap = document.querySelector('.tabs--gallery');
    if (!tabsWrap) return;
    tabsWrap.querySelectorAll('.tab').forEach((t) => {
      t.addEventListener('click', () => {
        tabsWrap.querySelectorAll('.tab').forEach((x) => x.classList.remove('tab--active'));
        t.classList.add('tab--active');
        const cat = t.dataset.cat;
        g.querySelectorAll('.gallery__item').forEach((item) => {
          if (cat === 'All' || item.dataset.cat === cat) item.style.display = '';
          else item.style.display = 'none';
        });
      });
    });
  });

  // Order stepper
  const stepper = document.querySelector('[data-stepper]');
  if (stepper) {
    const steps = stepper.querySelectorAll('.stepper__step');
    const panels = document.querySelectorAll('[data-step-panel]');
    let cur = 1;
    const render = () => {
      steps.forEach((s) => {
        const n = parseInt(s.dataset.step, 10);
        const dot = s.querySelector('.stepper__dot');
        const lab = s.querySelector('.stepper__label');
        dot.classList.remove('stepper__dot--active', 'stepper__dot--done');
        if (n < cur) dot.classList.add('stepper__dot--done');
        if (n === cur) dot.classList.add('stepper__dot--active');
        if (lab) lab.classList.toggle('stepper__label--active', n === cur);
      });
      panels.forEach((p) => {
        p.style.display = parseInt(p.dataset.stepPanel, 10) === cur ? '' : 'none';
      });
    };
    document.querySelectorAll('[data-step-next]').forEach((b) => b.addEventListener('click', () => { if (cur < 4) { cur++; render(); } }));
    document.querySelectorAll('[data-step-prev]').forEach((b) => b.addEventListener('click', () => { if (cur > 1) { cur--; render(); } }));
    render();
  }

  // Order option toggles
  document.querySelectorAll('[data-opt-group]').forEach((group) => {
    group.querySelectorAll('.opt').forEach((o) => {
      o.addEventListener('click', () => {
        group.querySelectorAll('.opt').forEach((x) => x.classList.remove('opt--active'));
        o.classList.add('opt--active');
      });
    });
  });

  // Order product picks (adds/removes from cart indicator)
  const cart = [];
  document.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pick;
      const idx = cart.indexOf(id);
      if (idx > -1) { cart.splice(idx, 1); btn.classList.remove('product-pick--active'); }
      else { cart.push(id); btn.classList.add('product-pick--active'); }
      const count = document.querySelector('[data-cart-count]');
      if (count) count.textContent = cart.length;
    });
  });

  // Cookie bar dismiss
  const cookie = document.querySelector('.cookie');
  if (cookie) {
    cookie.querySelectorAll('[data-dismiss-cookie]').forEach((b) => b.addEventListener('click', () => cookie.remove()));
  }

  // Join Rewards
  const joinBtn = document.querySelector('.rewards-strip .btn--dark');
  if (joinBtn) {
    joinBtn.addEventListener('click', () => {
      const strip = joinBtn.closest('.rewards-strip');
      if (strip) {
        strip.innerHTML = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg><div style="flex:1"><h3>You\'re in!</h3><p>Welcome to Farine Rewards. Your first star has been added.</p></div>';
        strip.style.background = 'var(--espresso)';
        strip.style.color = '#fff';
      }
    });
  }

  // Cart badge init
  try {
    const stored = JSON.parse(localStorage.getItem('lafarine_cart')) || [];
    const cnt = stored.reduce((s, i) => s + i.quantity, 0);
    const badge = document.querySelector('.frap__badge');
    if (badge) { badge.textContent = cnt; badge.style.display = cnt > 0 ? 'flex' : 'none'; }
    const navBadge = document.querySelector('.nav-cart-badge');
    if (navBadge) navBadge.textContent = cnt;
    const drawerBadge = document.getElementById('drawer-cart-count');
    if (drawerBadge) drawerBadge.textContent = cnt;
  } catch (e) {}

  // Place order confirmation
  const placeBtn = document.querySelector('[data-place-order]');
  if (placeBtn) {
    placeBtn.addEventListener('click', () => {
      const form = document.querySelector('[data-order-form]');
      const done = document.querySelector('[data-order-done]');
      if (form) form.style.display = 'none';
      if (done) done.style.display = '';
    });
  }
})();
