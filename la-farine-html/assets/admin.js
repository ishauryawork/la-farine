// La Farine — Admin Bundle
// Separate entry point for admin dashboard (not included in public bundle)
import { api } from './api.js';

const API_BASE = '/api';

async function apiReq(endpoint, opts = {}) {
  const token = localStorage.getItem('lafarine_token');
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${endpoint}`, { ...opts, headers });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function $(id) { return document.getElementById(id); }

let currentUser = null;

async function login() {
  const email = $('admin-email').value;
  const pass = $('admin-password').value;
  try {
    const data = await api.auth.login({ email, password: pass });
    if (!data.user?.is_admin) throw new Error('Not an admin user');
    currentUser = data.user;
    showApp();
  } catch (err) {
    $('login-error').textContent = err.message;
    $('login-error').style.display = '';
  }
}

function showApp() {
  $('login-screen').style.display = 'none';
  $('admin-app').style.display = '';
  loadDashboard();
}

async function checkAuth() {
  try {
    const token = localStorage.getItem('lafarine_token');
    const stored = localStorage.getItem('lafarine_user');
    const user = stored ? JSON.parse(stored) : null;
    if (!user || !user.is_admin || !token) {
      $('admin-app').style.display = 'none';
      $('login-screen').style.display = 'flex';
      return;
    }
    currentUser = user;
    showApp();
  } catch {
    $('admin-app').style.display = 'none';
    $('login-screen').style.display = 'flex';
  }
}

$('login-btn')?.addEventListener('click', login);
$('admin-password')?.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
$('admin-logout')?.addEventListener('click', () => {
  localStorage.removeItem('lafarine_token');
  localStorage.removeItem('lafarine_user');
  window.location.href = '/';
});

document.querySelectorAll('.sidebar a[data-page]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.sidebar a[data-page]').forEach(x => x.classList.remove('active'));
    a.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('page--active'));
    const page = $('page-' + a.dataset.page);
    if (page) {
      page.classList.add('page--active');
      $('page-title').textContent = a.textContent.trim();
      const loaders = { dashboard: loadDashboard, orders: loadOrders, products: loadProducts, blog: loadBlog, messages: loadMessages, hours: loadHours, gallery: loadGallery, settings: loadSettings };
      if (loaders[a.dataset.page]) loaders[a.dataset.page]();
    }
  });
});

$('sidebar-toggle')?.addEventListener('click', () => $('sidebar').classList.toggle('sidebar--open'));

async function loadDashboard() {
  try {
    const data = await apiReq('/admin-dashboard');
    $('stat-orders').textContent = data.stats.totalOrders || 0;
    $('stat-pending').textContent = data.stats.pendingOrders || 0;
    $('stat-revenue').textContent = data.stats.totalRevenue ? (data.stats.totalRevenue / 100).toLocaleString('en-IN') : '0';
    $('stat-messages').textContent = data.stats.unreadMessages || 0;
    if (data.recentOrders && data.recentOrders.length) {
      $('recent-orders').innerHTML = data.recentOrders.map(o => `
        <div style="display:flex;justify-content:space-between;padding:.8rem 0;border-bottom:1px solid #f0f0f0">
          <span style="font-weight:600">#${o.id.slice(0, 8).toUpperCase()}</span>
          <span>\u20B9${(o.total_cents / 100).toFixed(2)}</span>
          <span class="status-badge status-${o.status}">${o.status}</span>
        </div>
      `).join('');
    } else {
      $('recent-orders').innerHTML = '<p style="text-align:center;color:rgba(0,0,0,.58);padding:2rem">No orders yet</p>';
    }
  } catch (err) { console.error('Dashboard load error:', err); }
}

async function loadOrders(filter) {
  try {
    const allOrders = await apiReq('/orders-list');
    const filtered = filter ? allOrders.filter(o => o.status === filter) : allOrders;
    $('orders-table-body').innerHTML = (filtered || []).map(o => `
      <tr>
        <td><strong>#${o.id.slice(0, 8).toUpperCase()}</strong></td>
        <td>${o.customer_name || 'N/A'}</td>
        <td>\u20B9${(o.total_cents / 100).toFixed(2)}</td>
        <td><span class="status-badge status-${o.status}">${o.status}</span></td>
        <td>${o.payment_status}</td>
        <td>${new Date(o.created_at).toLocaleDateString('en-IN')}</td>
        <td><button class="btn btn--sm btn--outlined" data-order-id="${o.id}" data-action="view-order">View</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-action="view-order"]').forEach(b => {
      b.addEventListener('click', () => showOrderDetail(b.dataset.orderId));
    });
  } catch (err) { console.error(err); }
}

$('order-status-filter')?.addEventListener('change', () => loadOrders($('order-status-filter').value));

async function showOrderDetail(id) {
  try {
    const order = await apiReq(`/orders-get?id=${id}`);
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
      <div class="modal" id="order-modal">
        <div class="modal-content">
          <h2>Order #${order.id.slice(0, 8).toUpperCase()}</h2>
          <div class="form-group"><label>Status</label>
            <select id="order-status-select">
              <option value="pending_payment" ${order.status === 'pending_payment' ? 'selected' : ''}>Pending Payment</option>
              <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="preparing" ${order.status === 'preparing' ? 'selected' : ''}>Preparing</option>
              <option value="out_for_delivery" ${order.status === 'out_for_delivery' ? 'selected' : ''}>Out for Delivery</option>
              <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
              <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </div>
          <div class="form-group"><label>Total</label><p>\u20B9${(order.total_cents / 100).toFixed(2)} (Subtotal: \u20B9${(order.subtotal_cents / 100).toFixed(2)} + Delivery: \u20B9${(order.delivery_fee_cents / 100).toFixed(2)})</p></div>
          <div class="form-group"><label>Payment</label><p>${order.payment_status} ${order.razorpay_payment_id ? `\u00B7 ID: ${order.razorpay_payment_id}` : ''}</p></div>
          ${order.delivery_address ? `<div class="form-group"><label>Delivery</label><p>${order.delivery_address}, ${order.delivery_city || ''} ${order.delivery_pincode || ''}</p></div>` : ''}
          ${order.delivery_notes ? `<div class="form-group"><label>Notes</label><p>${order.delivery_notes}</p></div>` : ''}
          ${order.order_items ? `<div class="form-group"><label>Items</label>${order.order_items.map(i => `<p>${i.product_name} \u00D7 ${i.quantity} \u2014 \u20B9${(i.unit_price_cents * i.quantity / 100).toFixed(2)}</p>`).join('')}</div>` : ''}
          <div class="modal-actions">
            <button class="btn btn--outlined" id="order-modal-close">Close</button>
            <button class="btn btn--primary" id="order-save-status">Save Status</button>
            <button class="btn btn--danger" id="order-cancel-btn">Cancel Order</button>
          </div>
        </div>
      </div>
    `;
    $('order-modal').addEventListener('click', e => { if (e.target === $('order-modal')) $('order-modal').remove(); });
    $('order-modal-close').addEventListener('click', () => $('order-modal').remove());
    $('order-save-status').addEventListener('click', async () => {
      try {
        const newStatus = $('order-status-select').value;
        await apiReq(`/orders-status?id=${order.id}`, { method: 'PUT', body: JSON.stringify({ status: newStatus }) });
        $('order-modal').remove();
        loadOrders($('order-status-filter')?.value);
      } catch (err) { alert(err.message); }
    });
    $('order-cancel-btn').addEventListener('click', async () => {
      if (!confirm('Cancel this order?')) return;
      try {
        await apiReq(`/orders-status?id=${order.id}`, { method: 'PUT', body: JSON.stringify({ status: 'cancelled' }) });
        $('order-modal').remove();
        loadOrders($('order-status-filter')?.value);
      } catch (err) { alert(err.message); }
    });
  } catch (err) { alert(err.message); }
}

async function loadProducts() {
  try {
    const products = await api.products.list();
    $('products-table-body').innerHTML = (products || []).map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.category}</td>
        <td>\u20B9${(p.price_cents / 100).toFixed(2)}</td>
        <td>${p.is_available ? '\u2713' : '\u2717'}</td>
        <td><button class="btn btn--sm btn--outlined" data-action="edit-product" data-id="${p.id}" data-name="${p.name}" data-slug="${p.slug}" data-category="${p.category}" data-price="${p.price_cents}" data-image="${p.image_url || ''}" data-desc="${(p.description || '').replace(/"/g, '&quot;')}" data-available="${p.is_available}">Edit</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-action="edit-product"]').forEach(b => {
      b.addEventListener('click', () => showProductForm({
        id: b.dataset.id, name: b.dataset.name, slug: b.dataset.slug,
        category: b.dataset.category, price_cents: parseInt(b.dataset.price),
        image_url: b.dataset.image, description: b.dataset.desc, is_available: b.dataset.available === 'true'
      }));
    });
  } catch (err) { console.error(err); }
}

$('add-product-btn')?.addEventListener('click', () => showProductForm(null));

async function showProductForm(product) {
  const isEdit = !!product;
  const modal = $('modal-container');
  modal.innerHTML = `
    <div class="modal" id="product-modal">
      <div class="modal-content">
        <h2>${isEdit ? 'Edit Product' : 'Add Product'}</h2>
        <div class="form-group"><label>Name</label><input id="pf-name" value="${isEdit ? product.name : ''}" /></div>
        <div class="form-group"><label>Slug</label><input id="pf-slug" value="${isEdit ? product.slug : ''}" /></div>
        <div class="form-group"><label>Category</label><select id="pf-cat"><option value="Breads" ${isEdit && product.category === 'Breads' ? 'selected' : ''}>Breads</option><option value="Pastries" ${isEdit && product.category === 'Pastries' ? 'selected' : ''}>Pastries</option><option value="Cakes" ${isEdit && product.category === 'Cakes' ? 'selected' : ''}>Cakes</option><option value="Drinks" ${isEdit && product.category === 'Drinks' ? 'selected' : ''}>Drinks</option><option value="Seasonal" ${isEdit && product.category === 'Seasonal' ? 'selected' : ''}>Seasonal</option></select></div>
        <div class="form-row">
          <div class="form-group"><label>Price (paise)</label><input id="pf-price" type="number" value="${isEdit ? product.price_cents : ''}" /></div>
          <div class="form-group"><label>Available</label><select id="pf-avail"><option value="true" ${isEdit && product.is_available ? 'selected' : ''}>Yes</option><option value="false" ${isEdit && !product.is_available ? 'selected' : ''}>No</option></select></div>
        </div>
        <div class="form-group"><label>Image URL</label><input id="pf-img" value="${isEdit ? product.image_url || '' : ''}" /></div>
        <div class="form-group"><label>Description</label><textarea id="pf-desc" rows="3">${isEdit ? product.description || '' : ''}</textarea></div>
        <div class="modal-actions">
          <button class="btn btn--outlined" id="product-modal-close">Cancel</button>
          <button class="btn btn--primary" id="product-save">${isEdit ? 'Update' : 'Create'}</button>
          ${isEdit ? '<button class="btn btn--danger" id="product-delete">Delete</button>' : ''}
        </div>
      </div>
    </div>
  `;
  $('product-modal').addEventListener('click', e => { if (e.target === $('product-modal')) $('product-modal').remove(); });
  $('product-modal-close').addEventListener('click', () => $('product-modal').remove());
  $('product-save').addEventListener('click', async () => {
    const data = { name: $('pf-name').value, slug: $('pf-slug').value, category: $('pf-cat').value, price_cents: parseInt($('pf-price').value), image_url: $('pf-img').value, description: $('pf-desc').value, is_available: $('pf-avail').value === 'true' };
    try {
      if (isEdit) await api.products.update(product.id, data);
      else await api.products.create(data);
      $('product-modal').remove(); loadProducts();
    } catch (err) { alert(err.message); }
  });
  if (isEdit) {
    $('product-delete').addEventListener('click', async () => {
      if (!confirm('Delete this product?')) return;
      try { await api.products.delete(product.id); $('product-modal').remove(); loadProducts(); } catch (err) { alert(err.message); }
    });
  }
}

async function loadBlog() {
  try {
    const posts = await api.blog.list();
    $('blog-table-body').innerHTML = (posts || []).map(p => `
      <tr>
        <td><strong>${p.title}</strong></td>
        <td>${p.published ? '\u2713' : '\u2717'}</td>
        <td>${p.published_at ? new Date(p.published_at).toLocaleDateString('en-IN') : '\u2014'}</td>
        <td><button class="btn btn--sm btn--outlined" data-action="edit-post" data-id="${p.id}" data-title="${p.title}" data-slug="${p.slug}" data-excerpt="${(p.excerpt || '').replace(/"/g, '&quot;')}" data-content="${(p.content || '').replace(/"/g, '&quot;')}" data-published="${p.published}">Edit</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-action="edit-post"]').forEach(b => {
      b.addEventListener('click', () => showPostForm({
        id: b.dataset.id, title: b.dataset.title, slug: b.dataset.slug,
        excerpt: b.dataset.excerpt, content: b.dataset.content, published: b.dataset.published === 'true'
      }));
    });
  } catch (err) { console.error(err); }
}

$('add-post-btn')?.addEventListener('click', () => showPostForm(null));

async function showPostForm(post) {
  const isEdit = !!post;
  const modal = $('modal-container');
  modal.innerHTML = `
    <div class="modal" id="post-modal">
      <div class="modal-content">
        <h2>${isEdit ? 'Edit Post' : 'New Post'}</h2>
        <div class="form-group"><label>Title</label><input id="bp-title" value="${isEdit ? post.title : ''}" /></div>
        <div class="form-group"><label>Slug</label><input id="bp-slug" value="${isEdit ? post.slug : ''}" /></div>
        <div class="form-group"><label>Excerpt</label><textarea id="bp-excerpt" rows="2">${isEdit ? post.excerpt || '' : ''}</textarea></div>
        <div class="form-group"><label>Content (HTML)</label><textarea id="bp-content" rows="6">${isEdit ? post.content || '' : ''}</textarea></div>
        <div class="form-group"><label>Published</label><select id="bp-published"><option value="true" ${isEdit && post.published ? 'selected' : ''}>Yes</option><option value="false" ${isEdit && !post.published ? 'selected' : ''}>No</option></select></div>
        <div class="modal-actions">
          <button class="btn btn--outlined" id="post-modal-close">Cancel</button>
          <button class="btn btn--primary" id="post-save">${isEdit ? 'Update' : 'Create'}</button>
          ${isEdit ? '<button class="btn btn--danger" id="post-delete">Delete</button>' : ''}
        </div>
      </div>
    </div>
  `;
  $('post-modal').addEventListener('click', e => { if (e.target === $('post-modal')) $('post-modal').remove(); });
  $('post-modal-close').addEventListener('click', () => $('post-modal').remove());
  $('post-save').addEventListener('click', async () => {
    const data = { title: $('bp-title').value, slug: $('bp-slug').value, excerpt: $('bp-excerpt').value, content: $('bp-content').value, published: $('bp-published').value === 'true' };
    try {
      if (isEdit) await api.blog.update(post.id, data);
      else await api.blog.create(data);
      $('post-modal').remove(); loadBlog();
    } catch (err) { alert(err.message); }
  });
  if (isEdit) {
    $('post-delete').addEventListener('click', async () => {
      if (!confirm('Delete this post?')) return;
      try { await api.blog.delete(post.id); $('post-modal').remove(); loadBlog(); } catch (err) { alert(err.message); }
    });
  }
}

async function loadMessages() {
  try {
    const data = await apiReq('/messages-list');
    $('messages-table-body').innerHTML = (data || []).map(m => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td>${m.email}</td>
        <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.message}</td>
        <td>${new Date(m.created_at).toLocaleDateString('en-IN')}</td>
        <td><button class="btn btn--sm ${m.is_read ? 'btn--outlined' : 'btn--primary'}" data-msg-id="${m.id}" data-action="toggle-read">${m.is_read ? 'Read' : 'Unread'}</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-action="toggle-read"]').forEach(b => {
      b.addEventListener('click', async () => {
        try { await apiReq(`/messages-read?id=${b.dataset.msgId}`, { method: 'PUT' }); loadMessages(); } catch (err) { console.error(err); }
      });
    });
  } catch (err) { console.error(err); }
}

async function loadHours() {
  try {
    const data = await api.hours.get();
    $('hours-list').innerHTML = (data || []).map(h => `
      <div style="display:flex;gap:1.6rem;align-items:center;margin-bottom:1rem">
        <span style="min-width:100px;font-weight:600">${h.day_name}</span>
        <input type="time" class="hours-open" value="${h.open_time}" data-id="${h.id}" style="width:auto" />
        <span>to</span>
        <input type="time" class="hours-close" value="${h.close_time}" data-id="${h.id}" style="width:auto" />
        <label style="font-size:1.3rem"><input type="checkbox" class="hours-closed" data-id="${h.id}" ${h.is_closed ? 'checked' : ''} /> Closed</label>
      </div>
    `).join('');
  } catch (err) { console.error(err); }
}

$('save-hours-btn')?.addEventListener('click', async () => {
  const updates = [];
  document.querySelectorAll('.hours-open').forEach(el => updates.push({ id: el.dataset.id, open_time: el.value }));
  document.querySelectorAll('.hours-close').forEach(el => { const u = updates.find(x => x.id === el.dataset.id); if (u) u.close_time = el.value; });
  document.querySelectorAll('.hours-closed').forEach(el => { const u = updates.find(x => x.id === el.dataset.id); if (u) u.is_closed = el.checked; });
  try {
    for (const u of updates) await apiReq(`/hours-update?id=${u.id}`, { method: 'PUT', body: JSON.stringify(u) });
    alert('Hours saved!');
  } catch (err) { alert(err.message); }
});

async function loadGallery() {
  try {
    const data = await api.gallery.get();
    $('gallery-table-body').innerHTML = (data || []).map(g => `
      <tr>
        <td><img src="${g.image_url}" alt="${g.title || ''}" style="width:48px;height:48px;border-radius:8px;object-fit:cover" /></td>
        <td>${g.title || '\u2014'}</td>
        <td>${g.category || '\u2014'}</td>
        <td>${g.is_visible ? '\u2713' : '\u2717'}</td>
        <td><button class="btn btn--sm btn--danger" data-gal-id="${g.id}" data-action="del-gallery">Delete</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-action="del-gallery"]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm('Remove this image?')) return;
        try { await apiReq(`/gallery-delete?id=${b.dataset.galId}`, { method: 'DELETE' }); loadGallery(); } catch (err) { alert(err.message); }
      });
    });
  } catch (err) { console.error(err); }
}

$('add-gallery-btn')?.addEventListener('click', () => {
  const url = prompt('Image URL:');
  if (!url) return;
  const title = prompt('Title (optional):') || '';
  const cat = prompt('Category (optional):') || '';
  apiReq('/gallery-create', { method: 'POST', body: JSON.stringify({ image_url: url, title, category: cat, is_visible: true }) })
    .then(() => loadGallery()).catch(err => alert(err.message));
});

async function loadSettings() {
  try {
    const data = await api.settings.get();
    const keys = Object.keys(data);
    $('settings-form').innerHTML = keys.map(k => `
      <div class="form-group">
        <label>${k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</label>
        <input class="settings-input" data-key="${k}" value="${typeof data[k] === 'object' ? data[k].value || JSON.stringify(data[k]) : data[k]}" />
      </div>
    `).join('') + '<button class="btn btn--primary" id="save-settings">Save Settings</button>';
    $('save-settings').addEventListener('click', async () => {
      try {
        const updates = {};
        document.querySelectorAll('.settings-input').forEach(inp => {
          updates[inp.dataset.key] = { value: inp.value };
        });
        for (const [key, value] of Object.entries(updates)) {
          await apiReq(`/settings-update?key=${key}`, { method: 'PUT', body: JSON.stringify({ value }) });
        }
        alert('Settings saved!');
      } catch (err) { alert(err.message); }
    });
  } catch (err) { console.error(err); }
}

// Page fade-in
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.3s ease';
requestAnimationFrame(() => { document.body.style.opacity = '1'; });

checkAuth();
