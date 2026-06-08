import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { getClient } from '../lib/supabase.js';
import { ok, unauthorized, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const body = JSON.parse(event.body || '{}');
    const orderId = body.order_id || body.orderId;
    if (!orderId) return badRequest('Order ID required');

    const supabase = getClient();
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (error || !order) return badRequest('Order not found');
    if (order.payment_status === 'paid') return badRequest('Order already paid');

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!razorpayKeyId || !razorpayKeySecret) {
      return badRequest('Payment not configured (no Razorpay keys)');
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
