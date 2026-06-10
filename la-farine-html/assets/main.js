// La Farine — Application Bootstrap
// Centralized initialization: auth → toast → API → page modules → animations
import { showToast } from './toast.js';

// ─── App State ───
const app = {
  user: null,
  token: null,
  razorpayLoaded: false,
  page: document.body.dataset.page || 'home',
};

// ─── Razorpay SDK Loader ───
let razorpayPromise = null;

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (razorpayPromise) return razorpayPromise;

  razorpayPromise = new Promise((resolve, reject) => {
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) {
      const check = setInterval(() => {
        if (window.Razorpay) { clearInterval(check); resolve(window.Razorpay); }
      }, 100);
      setTimeout(() => { clearInterval(check); reject(new Error('Razorpay load timeout')); }, 10000);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      const check = setInterval(() => {
        if (window.Razorpay) { clearInterval(check); app.razorpayLoaded = true; resolve(window.Razorpay); }
      }, 100);
      setTimeout(() => { clearInterval(check); reject(new Error('Razorpay init timeout')); }, 5000);
    };
    script.onerror = () => {
      razorpayPromise = null;
      reject(new Error('Failed to load Razorpay SDK'));
    };
    document.head.appendChild(script);
  });

  return razorpayPromise;
}

// ─── Auth State ───
function initAuth() {
  try {
    app.token = localStorage.getItem('lafarine_token');
    const stored = localStorage.getItem('lafarine_user');
    if (stored) app.user = JSON.parse(stored);
  } catch { app.user = null; app.token = null; }

  // Update nav auth UI
  const navActions = document.querySelector('.nav__actions');
  if (navActions) {
    if (app.user) {
      const adminLink = app.user.is_admin ? `<a href="/admin/" class="btn btn--outlined">Admin</a>` : '';
      navActions.innerHTML = `${adminLink}<a href="account.html" class="btn btn--outlined">Account</a><button class="btn btn--primary" id="logout-btn">Logout</button>`;
      document.getElementById('logout-btn')?.addEventListener('click', () => {
        localStorage.removeItem('lafarine_token');
        localStorage.removeItem('lafarine_user');
        window.location.href = '/';
      });
    } else {
      navActions.innerHTML = `<button class="btn btn--outlined" id="login-btn">Sign In</button><a href="order.html" class="btn btn--primary">Order Now</a>`;
      document.getElementById('login-btn')?.addEventListener('click', showLoginModal);
    }
  }

  // Check if current page requires auth
  const protectedPages = ['account'];
  if (protectedPages.includes(app.page) && !app.user) {
    window.location.href = '/';
  }
}

// ─── Login Modal ───
function showLoginModal() {
  const existing = document.getElementById('auth-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'auth-modal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;padding:2rem';
  modal.innerHTML = `
    <div style="background:#fff;border-radius:12px;padding:3.2rem;max-width:400px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem">
        <h2 style="font-family:Lora,serif;font-size:2rem;color:#233127">Sign In</h2>
        <button id="auth-close" style="background:none;border:none;font-size:2rem;cursor:pointer;color:rgba(0,0,0,0.5)">&times;</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:1.2rem">
        <input type="email" id="auth-email" placeholder="Email" style="padding:1.2rem;border:1px solid #ddd;border-radius:8px;font-size:1.5rem">
        <input type="password" id="auth-password" placeholder="Password" style="padding:1.2rem;border:1px solid #ddd;border-radius:8px;font-size:1.5rem">
        <p id="auth-error" style="color:#8B2500;font-size:1.3rem;display:none"></p>
        <button id="auth-submit" class="btn btn--primary btn--full">Sign In</button>
        <p style="text-align:center;font-size:1.3rem;color:rgba(0,0,0,0.5)">
          No account? <a href="#" id="auth-to-signup" style="color:#C47A3A">Sign up</a>
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
  document.getElementById('auth-close')?.addEventListener('click', () => modal.remove());

  let isLogin = true;
  document.getElementById('auth-to-signup')?.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    document.querySelector('h2').textContent = isLogin ? 'Sign In' : 'Create Account';
    document.getElementById('auth-submit').textContent = isLogin ? 'Sign In' : 'Create Account';
    e.target.textContent = isLogin ? 'Sign up' : 'Sign in';
    e.target.parentElement.innerHTML = isLogin
      ? 'No account? <a href="#" id="auth-to-signup" style="color:#C47A3A">Sign up</a>'
      : 'Have an account? <a href="#" id="auth-to-signup" style="color:#C47A3A">Sign in</a>';
    document.getElementById('auth-to-signup')?.addEventListener('click', arguments.callee);
  });

  document.getElementById('auth-submit')?.addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('auth-error');
    if (!email || !password) { errorEl.textContent = 'Please fill in all fields'; errorEl.style.display = ''; return; }

    try {
      const res = await fetch('/api/auth-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('lafarine_token', data.token);
      localStorage.setItem('lafarine_user', JSON.stringify(data.user));
      modal.remove();
      window.location.reload();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = '';
    }
  });
}

// ─── Cart Badge ───
function initCartBadge() {
  try {
    const stored = JSON.parse(localStorage.getItem('lafarine_cart')) || [];
    const cnt = stored.reduce((s, i) => s + i.quantity, 0);
    const badge = document.querySelector('.frap__badge');
    if (badge) { badge.textContent = cnt; badge.style.display = cnt > 0 ? 'flex' : 'none'; }
    const navBadge = document.querySelector('.nav-cart-badge');
    if (navBadge) navBadge.textContent = cnt;
    const drawerBadge = document.getElementById('drawer-cart-count');
    if (drawerBadge) drawerBadge.textContent = cnt;
  } catch {}
}

// ─── Nav ───
function initNav() {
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

  const burger = document.querySelector('.nav__burger');
  const drawer = document.querySelector('.nav__drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('nav__drawer--open');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }
}

// ─── FAQ Accordion ───
function initFAQ() {
  document.querySelectorAll('.faq__item').forEach((item) => {
    const q = item.querySelector('.faq__q');
    if (q) q.addEventListener('click', () => item.classList.toggle('faq__item--open'));
  });
}

// ─── Category Tabs ───
function initTabs() {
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
}

// ─── Cookie Bar ───
function initCookieBar() {
  const cookie = document.querySelector('.cookie');
  if (cookie) {
    cookie.querySelectorAll('[data-dismiss-cookie]').forEach((b) => b.addEventListener('click', () => cookie.remove()));
  }
}

// ─── Order Option Toggles ───
function initOrderOptions() {
  document.querySelectorAll('[data-opt-group]').forEach((group) => {
    group.querySelectorAll('.opt').forEach((o) => {
      o.addEventListener('click', () => {
        group.querySelectorAll('.opt').forEach((x) => x.classList.remove('opt--active'));
        o.classList.add('opt--active');
      });
    });
  });
}

// ─── Page Fade In ───
function initPageTransition() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease';
  requestAnimationFrame(() => { document.body.style.opacity = '1'; });
}

// ─── Conditional Page Modules ───
async function initPageModules() {
  const page = app.page;

  // Load GSAP animations (non-blocking)
  import('./animations/index.js').then(m => m.initAnimations()).catch(() => {});

  if (page === 'order' || page === 'cart') {
    try {
      const mod = await import('./modules/order-flow.js');
      mod.initOrderFlow();
    } catch (e) { console.warn('Order flow init failed:', e); }
  }

  if (page === 'account') {
    try {
      const mod = await import('./modules/auth-ui.js');
      mod.initAuthUI();
    } catch (e) { console.warn('Auth UI init failed:', e); }
  }

  if (page === 'menu') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadProducts('[data-products-container]');
    } catch (e) { console.warn('Products load failed:', e); }
  }

  if (page === 'index' || page === 'home') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadProducts('[data-products-container]');
      await mod.loadTestimonials('[data-testimonials-container]');
    } catch (e) { console.warn('Home load failed:', e); }
  }

  if (page === 'blog') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadBlogPosts('[data-blog-container]');
    } catch (e) { console.warn('Blog load failed:', e); }
  }

  if (page === 'blog-post') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadBlogPost('[data-post-container]');
    } catch (e) { console.warn('Blog post load failed:', e); }
  }

  if (page === 'gallery') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadGallery('[data-gallery-container]');
    } catch (e) { console.warn('Gallery load failed:', e); }
  }

  if (page === 'contact') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadHours('[data-hours-container]');
    } catch (e) { console.warn('Hours load failed:', e); }
  }

  if (page === 'product') {
    try {
      const mod = await import('./modules/dynamic-content.js');
      await mod.loadProductDetail('[data-product-container]');
    } catch (e) { console.warn('Product load failed:', e); }
  }
}

// ─── Global Error Handler ───
function initGlobalErrors() {
  window.addEventListener('unhandledrejection', (e) => {
    console.error('[Unhandled]', e.reason);
    if (window.showToast) window.showToast('Something went wrong. Please try again.', 'error');
    e.preventDefault();
  });
  window.addEventListener('error', (e) => {
    console.error('[Global]', e.error);
  });
}

// ─── Bootstrap ───
function bootstrap() {
  initGlobalErrors();
  initNav();
  initAuth();
  initCartBadge();
  initFAQ();
  initTabs();
  initCookieBar();
  initOrderOptions();
  initPageTransition();
  initPageModules();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

export { app, showToast };
