const CART_KEY = 'lafarine_cart';

export const cart = {
  get() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this.updateBadge();
  },

  add(product, quantity = 1) {
    const items = this.get();
    const existing = items.find(i => i.slug === product.slug);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        slug: product.slug,
        name: product.name,
        price_cents: product.price_cents,
        image_url: product.image_url,
        quantity
      });
    }
    this.save(items);
  },

  remove(slug) {
    this.save(this.get().filter(i => i.slug !== slug));
  },

  updateQuantity(slug, quantity) {
    const items = this.get();
    const item = items.find(i => i.slug === slug);
    if (item) {
      if (quantity <= 0) {
        this.remove(slug);
      } else {
        item.quantity = quantity;
        this.save(items);
      }
    }
  },

  clear() {
    this.save([]);
  },

  getCount() {
    return this.get().reduce((sum, i) => sum + i.quantity, 0);
  },

  getSubtotal() {
    return this.get().reduce((sum, i) => sum + i.price_cents * i.quantity, 0);
  },

  getDeliveryFee() {
    const subtotal = this.getSubtotal();
    return subtotal >= 30000 ? 0 : 5000;
  },

  getTotal() {
    return this.getSubtotal() + this.getDeliveryFee();
  },

  updateBadge() {
    const count = this.getCount();
    const badge = document.querySelector('.frap__badge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  }
};
