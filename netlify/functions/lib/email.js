import { getAdminClient } from './supabase.js';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = 'La Farine Bakehouse <onboarding@resend.dev>';

export async function sendOrderConfirmation(order, items) {
  if (!RESEND_API_KEY) {
    console.log('Email skipped: RESEND_API_KEY not set');
    return;
  }

  const itemsHtml = items.map(i => `
    <tr>
      <td style="padding:8px 0;border-bottom:1px solid #eee">${i.product_name || i.name}</td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">₹${((i.unit_price_cents || i.price_cents) * i.quantity / 100).toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#FAF6EF;padding:32px 16px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24)">
    <div style="background:#4A2C17;padding:24px;text-align:center">
      <h1 style="color:#D4A847;font-family:Georgia,serif;font-size:24px;margin:0">La Farine Bakehouse</h1>
    </div>
    <div style="padding:32px 24px">
      <h2 style="font-size:20px;color:#4A2C17;margin:0 0 8px">Order confirmed!</h2>
      <p style="color:#666;font-size:14px;margin:0 0 16px">Thank you for your order, ${order.customer_name || 'Valued Customer'}.</p>
      <div style="background:#F5EDD8;border-radius:8px;padding:16px;margin-bottom:16px">
        <p style="margin:0 0 4px;font-size:13px;color:#666">Order #${order.id.slice(0, 8).toUpperCase()}</p>
        <p style="margin:0;font-size:13px;color:#666">${order.order_type === 'delivery' ? 'Delivery' : 'Pickup'} · ${order.preferred_time || 'As soon as possible'}</p>
        ${order.delivery_address ? `<p style="margin:0;font-size:13px;color:#666">${order.delivery_address}, ${order.delivery_city || ''} ${order.delivery_pincode || ''}</p>` : ''}
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <thead><tr style="background:#FAF6EF"><th style="padding:8px;text-align:left;font-size:12px;text-transform:uppercase;color:#4A2C17">Item</th><th style="padding:8px;text-align:center;font-size:12px;text-transform:uppercase;color:#4A2C17">Qty</th><th style="padding:8px;text-align:right;font-size:12px;text-transform:uppercase;color:#4A2C17">Total</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <div style="border-top:2px solid #F5EDD8;margin-top:16px;padding-top:16px">
        <div style="display:flex;justify-content:space-between;font-size:14px;color:#666;margin-bottom:4px"><span>Subtotal</span><span>₹${((order.subtotal_cents || 0) / 100).toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:14px;color:#666;margin-bottom:4px"><span>Delivery</span><span>${order.delivery_fee_cents === 0 ? 'FREE' : '₹' + ((order.delivery_fee_cents || 0) / 100).toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;color:#4A2C17;margin-top:8px;padding-top:8px;border-top:1px solid #eee"><span>Total</span><span>₹${((order.total_cents || 0) / 100).toFixed(2)}</span></div>
      </div>
    </div>
    <div style="background:#FAF6EF;padding:16px 24px;text-align:center;font-size:12px;color:#999">
      <p style="margin:0">La Farine Bakehouse · Galleria Market, DLF Phase 4 · Gurgaon, Haryana 122002</p>
      <p style="margin:4px 0 0">+91 98765 43210 · hello@lafarine.in</p>
    </div>
  </div>
</body>
</html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: order.customer_email || '', subject: `Order Confirmed — #${order.id.slice(0, 8).toUpperCase()}`, html }),
    });
    const data = await res.json();
    if (!res.ok) console.error('Email send failed:', data);
    return data;
  } catch (err) {
    console.error('Email send error:', err);
  }
}

export async function sendAdminNotification(order) {
  if (!RESEND_API_KEY) {
    console.log('Admin email skipped: RESEND_API_KEY not set');
    return;
  }

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#FAF6EF;padding:32px 16px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;padding:32px 24px">
    <h2 style="font-size:20px;color:#4A2C17;margin:0 0 16px">New order received!</h2>
    <p style="color:#666;font-size:14px;margin:0 0 16px">A new order has been placed on La Farine.</p>
    <div style="background:#F5EDD8;border-radius:8px;padding:16px;margin-bottom:16px">
      <p style="margin:0 0 4px"><strong>Order:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
      <p style="margin:0 0 4px"><strong>Customer:</strong> ${order.customer_name || 'N/A'}</p>
      <p style="margin:0 0 4px"><strong>Phone:</strong> ${order.customer_phone || 'N/A'}</p>
      <p style="margin:0 0 4px"><strong>Type:</strong> ${order.order_type === 'delivery' ? 'Delivery' : 'Pickup'}</p>
      <p style="margin:0 0 4px"><strong>Total:</strong> ₹${((order.total_cents || 0) / 100).toFixed(2)}</p>
      ${order.delivery_address ? `<p style="margin:0"><strong>Address:</strong> ${order.delivery_address}, ${order.delivery_city || ''} ${order.delivery_pincode || ''}</p>` : ''}
    </div>
    <p style="font-size:12px;color:#999;margin:0">Manage this order in the admin panel.</p>
  </div>
</body>
</html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: 'ishauryawork@gmail.com', subject: `New Order: #${order.id.slice(0, 8).toUpperCase()}`, html }),
    });
    const data = await res.json();
    if (!res.ok) console.error('Admin email failed:', data);
    return data;
  } catch (err) {
    console.error('Admin email error:', err);
  }
}
