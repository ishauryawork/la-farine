import { auth } from '../auth.js';
import { api } from '../api.js';
import { cart } from '../cart.js';
import { loadRazorpay } from '../main.js';

export function initOrderFlow() {
  const form = document.querySelector('[data-order-form]');
  if (!form) return;

  const stepPanels = document.querySelectorAll('[data-step-panel]');
  const stepper = document.querySelector('[data-stepper]');
  const nextBtns = document.querySelectorAll('[data-step-next]');
  const prevBtns = document.querySelectorAll('[data-step-prev]');
  const placeOrderBtn = document.querySelector('[data-place-order]');
  const itemsContainer = document.getElementById('order-items');
  const summaryContainer = document.getElementById('order-summary');
  const doneContainer = document.querySelector('[data-order-done]');

  let currentStep = 1;

  function renderStep(step) {
    stepPanels.forEach(p => {
      p.style.display = parseInt(p.dataset.stepPanel) === step ? '' : 'none';
    });
    if (stepper) {
      stepper.querySelectorAll('.stepper__step').forEach(s => {
        const n = parseInt(s.dataset.step);
        const dot = s.querySelector('.stepper__dot');
        const lab = s.querySelector('.stepper__label');
        dot?.classList.remove('stepper__dot--active', 'stepper__dot--done');
        if (n < step) dot?.classList.add('stepper__dot--done');
        if (n === step) dot?.classList.add('stepper__dot--active');
        lab?.classList.toggle('stepper__label--active', n === step);
      });
    }
    currentStep = step;
  }

  nextBtns.forEach(b => b.addEventListener('click', () => {
    if (currentStep < 4) {
      if (currentStep === 2) updateSummary();
      renderStep(currentStep + 1);
    }
  }));

  prevBtns.forEach(b => b.addEventListener('click', () => {
    if (currentStep > 1) renderStep(currentStep - 1);
  }));

  function renderItems() {
    if (!itemsContainer) return;
    const items = cart.get();
    if (items.length === 0) {
      itemsContainer.innerHTML = '<p style="text-align:center;padding:3.2rem;color:var(--text-soft)">Your cart is empty. <a href="menu.html">Browse our menu</a></p>';
      return;
    }
    itemsContainer.innerHTML = items.map(item => `
      <div class="order-item" style="display:flex;gap:1.6rem;align-items:center;padding:1.2rem 0;border-bottom:1px solid #eee">
        <img src="${item.image_url || 'https://placehold.co/60x60/FAF6EF/4A2C17?text=Bread'}" alt="${item.name}" style="width:60px;height:60px;border-radius:8px;object-fit:cover">
        <div style="flex:1">
          <p style="font-weight:600;font-size:1.5rem;color:var(--espresso)">${item.name}</p>
          <p style="font-size:1.3rem;color:var(--text-soft)">₹${(item.price_cents / 100).toFixed(2)}</p>
        </div>
        <div style="display:flex;align-items:center;gap:0.8rem">
          <button class="qty-btn" data-slug="${item.slug}" data-dir="minus" style="width:32px;height:32px;border-radius:50%;border:1px solid #ddd;background:#fff;cursor:pointer;font-size:1.6rem;display:flex;align-items:center;justify-content:center">−</button>
          <span style="font-size:1.5rem;font-weight:600;min-width:24px;text-align:center">${item.quantity}</span>
          <button class="qty-btn" data-slug="${item.slug}" data-dir="plus" style="width:32px;height:32px;border-radius:50%;border:1px solid #ddd;background:#fff;cursor:pointer;font-size:1.6rem;display:flex;align-items:center;justify-content:center">+</button>
        </div>
        <button class="remove-item" data-slug="${item.slug}" style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:1.6rem">&times;</button>
      </div>
    `).join('');

    itemsContainer.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.slug;
        const dir = btn.dataset.dir;
        const item = cart.get().find(i => i.slug === slug);
        if (item) {
          const newQty = dir === 'plus' ? item.quantity + 1 : item.quantity - 1;
          cart.updateQuantity(slug, newQty);
          renderItems();
        }
      });
    });

    itemsContainer.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.remove(btn.dataset.slug);
        renderItems();
      });
    });
  }

  function updateSummary() {
    if (!summaryContainer) return;
    const items = cart.get();
    const subtotal = cart.getSubtotal();
    const deliveryFee = cart.getDeliveryFee();
    const total = cart.getTotal();

    summaryContainer.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:1.2rem;padding:2rem;background:var(--wheat);border-radius:12px">
        <h3 style="font-family:Lora,serif;font-size:1.8rem;color:var(--espresso)">Order Summary</h3>
        ${items.map(item => `
          <div style="display:flex;justify-content:space-between;font-size:1.4rem">
            <span>${item.name} × ${item.quantity}</span>
            <span>₹${((item.price_cents * item.quantity) / 100).toFixed(2)}</span>
          </div>
        `).join('')}
        <hr style="border:none;border-top:1px solid #ddd">
        <div style="display:flex;justify-content:space-between;font-size:1.4rem">
          <span>Subtotal</span><span>₹${(subtotal / 100).toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:1.4rem">
          <span>Delivery fee</span><span>${deliveryFee === 0 ? 'FREE' : `₹${(deliveryFee / 100).toFixed(2)}`}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:1.8rem;font-weight:700;color:var(--espresso)">
          <span>Total</span><span>₹${(total / 100).toFixed(2)}</span>
        </div>
      </div>
    `;
  }

  async function placeOrder() {
    if (!auth.isLoggedIn()) {
      const { initAuthUI } = await import('./auth-ui.js');
      initAuthUI();
      document.getElementById('login-btn')?.click();
      return;
    }

    const items = cart.get();
    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    const deliveryAddress = document.getElementById('delivery-address')?.value;
    const deliveryCity = document.getElementById('delivery-city')?.value;
    const deliveryPincode = document.getElementById('delivery-pincode')?.value;
    const deliveryPhone = document.getElementById('delivery-phone')?.value;
    const deliveryNotes = document.getElementById('delivery-notes')?.value;

    try {
      const orderData = await api.orders.create({
        items: items.map(i => ({ slug: i.slug, quantity: i.quantity })),
        type: document.querySelector('[data-opt-group="type"] .opt--active')?.dataset?.type || 'pickup',
        customer_name: document.getElementById('delivery-name')?.value || '',
        customer_phone: deliveryPhone,
        delivery_address: deliveryAddress,
        delivery_city: deliveryCity,
        delivery_pincode: deliveryPincode,
        delivery_notes: deliveryNotes
      });

      const paymentData = await api.payments.create({ order_id: orderData.order.id });

      await loadRazorpay();

      const options = {
        key: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'La Farine Bakehouse',
        description: `Order #${orderData.order.id.slice(0, 8)}`,
        order_id: paymentData.razorpayOrderId,
        handler: async function(response) {
          try {
            await api.payments.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            cart.clear();
            if (form) form.style.display = 'none';
            if (doneContainer) doneContainer.style.display = '';
            document.querySelector('[data-order-number]') && (document.querySelector('[data-order-number]').textContent = orderData.order.id.slice(0, 8).toUpperCase());
          } catch (err) {
            alert('Payment verification failed: ' + err.message);
          }
        },
        prefill: { email: auth.getUser()?.email },
        theme: { color: '#233127' },
        modal: {
          ondismiss: function() {
            alert('Payment cancelled. Your cart items are saved. You can retry when ready.');
          }
        }
      };

      const Razorpay = window.Razorpay || await loadRazorpay();
      const rzp = new Razorpay(options);
      rzp.open();
    } catch (err) {
      alert('Error placing order: ' + err.message);
    }
  }

  if (itemsContainer) renderItems();
  if (placeOrderBtn) placeOrderBtn.addEventListener('click', placeOrder);
  renderStep(1);
  cart.updateBadge();
}
