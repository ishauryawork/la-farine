import { auth } from '../auth.js';

export function initAuthUI() {
  const navActions = document.querySelector('.nav__actions');
  if (!navActions) return;

  const render = (user) => {
    const adminLink = user?.is_admin ? '<a href="/admin" class="btn btn--outlined">Admin</a>' : '';
    if (user) {
      navActions.innerHTML = `
        ${adminLink}
        <a href="/account" class="btn btn--outlined">Account</a>
        <button class="btn btn--primary" id="logout-btn">Logout</button>
      `;
      document.getElementById('logout-btn')?.addEventListener('click', () => auth.logout());
    } else {
      navActions.innerHTML = `
        <button class="btn btn--outlined" id="login-btn">Sign In</button>
        <a href="order.html" class="btn btn--primary">Order Now</a>
      `;
      document.getElementById('login-btn')?.addEventListener('click', showLoginModal);
    }
  };

  const user = auth.getUser();
  render(user);
  auth.me().then(render).catch(() => render(null));
}

function showLoginModal() {
  const existing = document.getElementById('auth-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'auth-modal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;padding:2rem';
  modal.innerHTML = `
    <div style="background:#fff;border-radius:12px;padding:3.2rem;max-width:400px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem">
        <h2 style="font-family:Lora,serif;font-size:2rem;color:var(--espresso)">Sign In</h2>
        <button id="auth-close" style="background:none;border:none;font-size:2rem;cursor:pointer;color:var(--text-soft)">&times;</button>
      </div>
      <div id="auth-form">
        <div style="display:flex;flex-direction:column;gap:1.2rem">
          <input type="email" id="auth-email" placeholder="Email" style="padding:1.2rem;border:1px solid #ddd;border-radius:8px;font-size:1.5rem">
          <input type="password" id="auth-password" placeholder="Password" style="padding:1.2rem;border:1px solid #ddd;border-radius:8px;font-size:1.5rem">
          <p id="auth-error" style="color:#e74c3c;font-size:1.3rem;display:none"></p>
          <button id="auth-submit" class="btn btn--primary" style="width:100%;justify-content:center">Sign In</button>
          <p style="text-align:center;font-size:1.3rem;color:var(--text-soft)">
            No account? <a href="#" id="auth-to-signup" style="color:var(--caramel)">Sign up</a>
          </p>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
  document.getElementById('auth-close')?.addEventListener('click', () => modal.remove());

  let isLogin = true;

  const toggleForm = () => {
    isLogin = !isLogin;
    document.querySelector('#auth-form h2')?.remove();
    const heading = modal.querySelector('h2');
    if (heading) heading.textContent = isLogin ? 'Sign In' : 'Create Account';
    const submitBtn = document.getElementById('auth-submit');
    if (submitBtn) submitBtn.textContent = isLogin ? 'Sign In' : 'Create Account';
    const toggle = document.getElementById('auth-to-signup');
    if (toggle) {
      toggle.textContent = isLogin ? 'Sign up' : 'Sign in';
      toggle.parentElement.innerHTML = isLogin
        ? 'No account? <a href="#" id="auth-to-signup" style="color:var(--caramel)">Sign up</a>'
        : 'Have an account? <a href="#" id="auth-to-signup" style="color:var(--caramel)">Sign in</a>';
      document.getElementById('auth-to-signup')?.addEventListener('click', (e) => { e.preventDefault(); toggleForm(); });
    }
  };

  document.getElementById('auth-to-signup')?.addEventListener('click', (e) => { e.preventDefault(); toggleForm(); });

  document.getElementById('auth-submit')?.addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('auth-error');

    if (!email || !password) {
      errorEl.textContent = 'Please fill in all fields';
      errorEl.style.display = '';
      return;
    }

    try {
      if (isLogin) {
        await auth.login(email, password);
      } else {
        await auth.signup(email, password);
        await auth.login(email, password);
      }
      modal.remove();
      window.location.reload();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = '';
    }
  });
}
