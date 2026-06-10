import { api } from '../api.js';

const FALLBACK_UI = `
  <div style="text-align:center;padding:4rem 2rem;color:var(--text-soft)">
    <p style="font-size:4rem;margin-bottom:1.6rem">🍞</p>
    <p style="font-size:1.6rem;font-weight:600;margin-bottom:.8rem">Something went wrong</p>
    <p style="font-size:1.4rem">Please try refreshing the page or contact us if this persists.</p>
  </div>
`;

const EMPTY_UI = `
  <div style="text-align:center;padding:4rem 2rem;color:var(--text-soft)">
    <p style="font-size:1.4rem">Nothing to show here yet.</p>
  </div>
`;

function showToast(msg, type = 'error') {
  if (window.showToast) window.showToast(msg, type);
}

export async function loadProducts(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  try {
    const products = await api.products.list();
    if (!products || products.length === 0) {
      container.innerHTML = EMPTY_UI;
      return;
    }

    container.innerHTML = products.map(p => `
      <div class="card" data-cat="${p.category}">
        <div class="product__img"><img src="${p.image_url || 'https://placehold.co/400x400/FAF6EF/4A2C17?text=Bread'}" alt="${p.name}" loading="lazy" /></div>
        <div class="card__body">
          <span class="product__cat">${p.category}</span>
          <h3 class="product__name">${p.name}</h3>
          <p class="product__desc">${p.description?.slice(0, 60) || ''}${p.description?.length > 60 ? '…' : ''}</p>
          <div class="product__foot">
            <span class="product__price">₹${(p.price_cents / 100).toFixed(2)}</span>
            <a href="product.html?id=${p.slug}" class="btn btn--primary">View Product</a>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('[Dynamic] Failed to load products:', err);
    container.innerHTML = FALLBACK_UI;
    showToast('Failed to load products');
  }
}

export async function loadBlogPosts(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  try {
    const posts = await api.blog.list();
    if (!posts || posts.length === 0) {
      container.innerHTML = EMPTY_UI;
      return;
    }

    container.innerHTML = posts.map(p => `
      <div class="card">
        <div class="card__img"><img src="${p.image_url || 'https://placehold.co/600x400/FAF6EF/4A2C17?text=Journal'}" alt="${p.title}" loading="lazy" /></div>
        <div class="card__body">
          <span class="blog__meta">${new Date(p.published_at).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })} · ${p.author}</span>
          <h3 class="blog__title">${p.title}</h3>
          <p class="blog__excerpt">${p.excerpt}</p>
          <a href="blog-post.html?slug=${p.slug}" class="btn btn--text">Read More</a>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('[Dynamic] Failed to load blog posts:', err);
    container.innerHTML = FALLBACK_UI;
    showToast('Failed to load articles');
  }
}

export async function loadBlogPost(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  if (!slug) { container.innerHTML = '<p>Post not found.</p>'; return; }

  try {
    const post = await api.blog.get(slug);
    if (!post) { container.innerHTML = '<p>Post not found.</p>'; return; }

    container.innerHTML = `
      <div class="blog__meta" style="font-size:1.3rem;color:var(--text-soft);margin-bottom:1.6rem">
        ${new Date(post.published_at).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })} · ${post.author}
      </div>
      <h1 style="font-family:Lora,serif;font-size:clamp(2.4rem,4vw,3.6rem);color:var(--espresso);font-weight:500;line-height:1.15;margin-bottom:1.6rem">${post.title}</h1>
      ${post.image_url ? `<img src="${post.image_url}" alt="${post.title}" style="width:100%;border-radius:12px;margin-bottom:2.4rem" />` : ''}
      <div style="font-size:1.7rem;line-height:1.7;color:var(--text-soft);max-width:72rem">${post.content}</div>
    `;
  } catch (err) {
    console.error('[Dynamic] Failed to load blog post:', err);
    container.innerHTML = FALLBACK_UI;
    showToast('Failed to load article');
  }
}

export async function loadTestimonials(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  try {
    const testimonials = await api.testimonials.get();
    if (!testimonials || testimonials.length === 0) {
      container.innerHTML = EMPTY_UI;
      return;
    }

    container.innerHTML = testimonials.map(t => `
      <div class="card" style="display:flex;flex-direction:column">
        <div class="card__body" style="flex:1">
          ${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}
          <p style="font-size:1.5rem;line-height:1.6;color:var(--text-soft);margin:1rem 0">"${t.content}"</p>
        </div>
        <div style="padding:1.6rem;padding-top:0">
          <p style="font-weight:600;color:var(--espresso)">${t.name}</p>
          ${t.role ? `<p style="font-size:1.3rem;color:var(--text-soft)">${t.role}</p>` : ''}
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('[Dynamic] Failed to load testimonials:', err);
    container.innerHTML = FALLBACK_UI;
  }
}

export async function loadGallery(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  try {
    const images = await api.gallery.get();
    if (!images || images.length === 0) {
      container.innerHTML = EMPTY_UI;
      return;
    }

    container.innerHTML = images.map(img => `
      <div class="gallery__item" data-cat="${img.category || 'All'}">
        <img src="${img.image_url}" alt="${img.title || 'Bakery photo'}" loading="lazy" />
      </div>
    `).join('');
  } catch (err) {
    console.error('[Dynamic] Failed to load gallery:', err);
    container.innerHTML = FALLBACK_UI;
    showToast('Failed to load gallery');
  }
}

export async function loadHours(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  try {
    const hours = await api.hours.get();
    if (!hours || hours.length === 0) {
      container.innerHTML = EMPTY_UI;
      return;
    }

    container.innerHTML = hours.map(h => `
      <div class="hours__row">
        <span class="hours__day">${h.day_name}</span>
        <span class="hours__time">${h.is_closed ? 'Closed' : `${h.open_time} – ${h.close_time}`}</span>
      </div>
    `).join('');
  } catch (err) {
    console.error('[Dynamic] Failed to load hours:', err);
    container.innerHTML = FALLBACK_UI;
  }
}

export async function loadProductDetail(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('id');
  if (!slug) { container.innerHTML = '<p>Product not found.</p>'; return; }

  try {
    const product = await api.products.get(slug);
    if (!product) { container.innerHTML = '<p>Product not found.</p>'; return; }

    container.innerHTML = `
      <div class="product-detail__img"><img src="${product.image_url || 'https://placehold.co/600x600/FAF6EF/4A2C17?text=Product'}" alt="${product.name}" /></div>
      <div class="product-detail__info">
        <span class="product-detail__cat">${product.category}</span>
        <h1 class="product-detail__name">${product.name}</h1>
        <p class="product-detail__price">₹${(product.price_cents / 100).toFixed(2)}</p>
        <p class="product-detail__desc">${product.description}</p>
        <div class="product-detail__meta">
          <div class="product-detail__meta-item"><span class="product-detail__meta-label">Allergens</span><span>${product.allergens || 'N/A'}</span></div>
          <div class="product-detail__meta-item"><span class="product-detail__meta-label">Ingredients</span><span>${product.ingredients || 'N/A'}</span></div>
        </div>
        <button class="btn btn--primary btn--lg" id="add-to-cart" style="width:100%;justify-content:center">
          Add to Order — ₹${(product.price_cents / 100).toFixed(2)}
        </button>
      </div>
    `;

    document.getElementById('add-to-cart')?.addEventListener('click', () => {
      import('../cart.js').then(m => {
        m.cart.add({ slug: product.slug, name: product.name, price_cents: product.price_cents, image_url: product.image_url });
        m.cart.updateBadge();
        window.location.href = 'cart.html';
      });
    });
  } catch (err) {
    console.error('[Dynamic] Failed to load product:', err);
    container.innerHTML = FALLBACK_UI;
    showToast('Failed to load product');
  }
}
