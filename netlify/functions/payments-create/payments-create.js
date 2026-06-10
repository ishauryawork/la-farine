import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { getClient } from '../lib/supabase.js';
import { ok, unauthorized, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `payments-create:${ip}`, max: 5, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many payment requests. Please wait.', limit.headers);

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const body = JSON.parse(event.body || '{}');
    const orderId = body.order_id || body.orderId;
    if (!orderId || typeof orderId !== 'string') return badRequest('Valid order ID required');

    const supabase = getClient();
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (error || !order) return badRequest('Order not found');
    if (order.deleted_at) return badRequest('Order not found');
    if (order.payment_status === 'paid') return badRequest('Order already paid');
    if (order.status === 'cancelled') return badRequest('Order was cancelled');
    if (order.status === 'failed') return badRequest('Order failed');

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!razorpayKeyId || !razorpayKeySecret) {
      return badRequest('Payment not configured');
    }

    const auth = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');

    const razorpayOrder = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: order.total_cents,
        currency: 'INR',
        receipt: orderId,
        notes: { user_id: user.id }
      })
    });

    const razorpayData = await razorpayOrder.json();

    if (!razorpayOrder.ok) return badRequest(razorpayData.error?.description || 'Razorpay error');

    await supabase
      .from('orders')
      .update({ razorpay_order_id: razorpayData.id })
      .eq('id', orderId);

    return ok({
      razorpayOrderId: razorpayData.id,
      amount: razorpayData.amount,
      currency: razorpayData.currency,
      keyId: razorpayKeyId
    });
  } catch (e) {
    return serverError(e);
  }
}
