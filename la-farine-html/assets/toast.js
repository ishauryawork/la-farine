const TOAST_DURATION = 4000;
const CONTAINER_ID = 'la-farine-toasts';

function ensureContainer() {
  let container = document.getElementById(CONTAINER_ID);
  if (!container) {
    container = document.createElement('div');
    container.id = CONTAINER_ID;
    container.style.cssText = 'position:fixed;top:80px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:12px;pointer-events:none;max-width:380px;width:calc(100% - 40px);';
    document.body.appendChild(container);
  }
  return container;
}

const STYLES = {
  success: { bg: '#233127', color: '#fff', icon: '\u2713' },
  error: { bg: '#8B2500', color: '#fff', icon: '\u2717' },
  info: { bg: '#C47A3A', color: '#fff', icon: '\u2139' },
  warning: { bg: '#D7B16D', color: '#2A1A12', icon: '\u26A0' },
};

export function showToast(message, type = 'info', duration = TOAST_DURATION) {
  const container = ensureContainer();
  const style = STYLES[type] || STYLES.info;

  const toast = document.createElement('div');
  toast.style.cssText = `
    pointer-events: auto;
    background: ${style.bg};
    color: ${style.color};
    padding: 14px 20px;
    border-radius: 12px;
    font-family: 'Nunito Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 10px;
    opacity: 0;
    transform: translateX(20px);
    transition: all 0.3s cubic-bezier(0.32, 2.32, 0.61, 0.27);
  `;

  toast.innerHTML = `<span style="font-size:16px;font-weight:700">${style.icon}</span><span>${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function clearToasts() {
  const container = document.getElementById(CONTAINER_ID);
  if (container) container.innerHTML = '';
}
