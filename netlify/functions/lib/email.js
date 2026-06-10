import { Resend } from 'resend';
import { getAdminClient } from './supabase.js';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = 'La Farine Bakehouse <onboarding@resend.dev>';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'hello@lafarine.in';

let resendClient = null;

function getClient() {
  if (!RESEND_API_KEY) return null;
  if (!resendClient) resendClient = new Resend(RESEND_API_KEY);
  return resendClient;
}

async function sendWithRetry(fn, retries = 2, delayMs = 1000) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = await fn();
      return result;
    } catch (err) {
      if (attempt === retries) {
        console.error(`Email failed after ${retries + 1} attempts:`, err.message);
        return null;
      }
      await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
    }
  }
  return null;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function sendOrderConfirmation(order, items) {
  const client = getClient();
  if (!client) {
    console.log('Email skipped: RESEND_API_KEY not set');
    return null;
  }

  const orderNum = order.id.slice(0, 8).toUpperCase();
  const customerName = escapeHtml(order.customer_name || 'Valued Customer');
  const deliveryType = order.order_type === 'delivery' ? 'Delivery' : 'Pickup';
  const preferredTime = escapeHtml(order.preferred_time || 'As soon as possible');

  const itemsHtml = items.map(i => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #f0ece6;font-size:14px;color:#2A1A12">${escapeHtml(i.product_name || i.name)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0ece6;text-align:center;font-size:14px;color:#2A1A12">${i.quantity}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0ece6;text-align:right;font-size:14px;color:#2A1A12;font-weight:600">\u20B9${((i.unit_price_cents || i.price_cents) * i.quantity / 100).toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F6F1E7">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px">
    <div style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24)">
      <div style="background:#233127;padding:28px 24px;text-align:center">
        <h1 style="color:#D7B16D;font-family:Georgia,'Times New Roman',serif;font-size:26px;margin:0;letter-spacing:-0.01em">La Farine Bakehouse</h1>
      </div>
      <div style="padding:32px 28px">
        <div style="text-align:center;margin-bottom:24px">
          <div style="width:48px;height:48px;border-radius:50%;background:#233127;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:12px">\u2713</div>
          <h2 style="font-size:22px;color:#233127;margin:0 0 4px;font-family:Georgia,'Times New Roman',serif">Order Confirmed!</h2>
          <p style="color:#666;font-size:14px;margin:0">Thank you for your order, ${customerName}.</p>
        </div>
        <div style="background:#F6F1E7;border-radius:8px;padding:16px 20px;margin-bottom:20px">
          <p style="margin:0 0 6px;font-size:13px;color:#666"><strong>Order #${orderNum}</strong></p>
          <p style="margin:0 0 4px;font-size:13px;color:#666">${deliveryType} \u00B7 ${preferredTime}</p>
          ${order.delivery_address ? `<p style="margin:0;font-size:13px;color:#666">${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_city || '')} ${escapeHtml(order.delivery_pincode || '')}</p>` : ''}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
          <thead><tr style="background:#F6F1E7"><th style="padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#233127;font-weight:600">Item</th><th style="padding:10px 12px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#233127;font-weight:600">Qty</th><th style="padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#233127;font-weight:600">Total</th></tr></thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="border-top:2px solid #F6F1E7;padding-top:16px">
          <div style="display:flex;justify-content:space-between;font-size:14px;color:#666;margin-bottom:6px"><span>Subtotal</span><span>\u20B9${((order.subtotal_cents || 0) / 100).toFixed(2)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:14px;color:#666;margin-bottom:6px"><span>Delivery</span><span>${order.delivery_fee_cents === 0 ? 'FREE' : '\u20B9' + ((order.delivery_fee_cents || 0) / 100).toFixed(2)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;color:#233127;margin-top:10px;padding-top:10px;border-top:1px solid #eee"><span>Total</span><span>\u20B9${((order.total_cents || 0) / 100).toFixed(2)}</span></div>
        </div>
      </div>
      <div style="background:#F6F1E7;padding:20px 28px;text-align:center;font-size:12px;color:#999">
        <p style="margin:0 0 4px">La Farine Bakehouse \u00B7 Galleria Market, DLF Phase 4</p>
        <p style="margin:0 0 4px">Gurgaon, Haryana 122002</p>
        <p style="margin:0">+91 98765 43210 \u00B7 hello@lafarine.in</p>
      </div>
    </div>
  </div>
</body>
</html>`;

  const result = await sendWithRetry(() =>
    client.emails.send({
      from: FROM_EMAIL,
      to: order.customer_email,
      subject: `Order Confirmed \u2014 #${orderNum}`,
      html
    })
  );

  if (result) {
    try {
      const supabase = getAdminClient();
      await supabase.from('orders').update({ email_status: 'sent' }).eq('id', order.id);
    } catch {}
  }

  return result;
}

export async function sendAdminNotification(order) {
  const client = getClient();
  if (!client) {
    console.log('Admin email skipped: RESEND_API_KEY not set');
    return null;
  }

  const orderNum = order.id.slice(0, 8).toUpperCase();

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F6F1E7">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px">
    <div style="background:#fff;border-radius:12px;overflow:hidden;padding:28px">
      <h2 style="font-size:20px;color:#233127;margin:0 0 12px;font-family:Georgia,'Times New Roman',serif">New Order Received</h2>
      <p style="color:#666;font-size:14px;margin:0 0 16px">A new order has been placed on La Farine.</p>
      <div style="background:#F6F1E7;border-radius:8px;padding:16px 20px;margin-bottom:16px">
        <p style="margin:0 0 6px;font-size:14px"><strong>Order:</strong> #${orderNum}</p>
        <p style="margin:0 0 6px;font-size:14px"><strong>Customer:</strong> ${escapeHtml(order.customer_name || 'N/A')}</p>
        <p style="margin:0 0 6px;font-size:14px"><strong>Phone:</strong> ${escapeHtml(order.customer_phone || 'N/A')}</p>
        <p style="margin:0 0 6px;font-size:14px"><strong>Type:</strong> ${order.order_type === 'delivery' ? 'Delivery' : 'Pickup'}</p>
        <p style="margin:0 0 6px;font-size:14px"><strong>Total:</strong> \u20B9${((order.total_cents || 0) / 100).toFixed(2)}</p>
        ${order.delivery_address ? `<p style="margin:0;font-size:14px"><strong>Address:</strong> ${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_city || '')} ${escapeHtml(order.delivery_pincode || '')}</p>` : ''}
      </div>
      <p style="font-size:12px;color:#999;margin:0">Manage this order in the admin panel.</p>
    </div>
  </div>
</body>
</html>`;

  return sendWithRetry(() =>
    client.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Order: #${orderNum} \u2014 \u20B9${((order.total_cents || 0) / 100).toFixed(2)}`,
      html
    })
  );
}
