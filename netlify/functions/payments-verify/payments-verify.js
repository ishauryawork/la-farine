import { handleCors } from '../lib/cors.js';
import { getClient, getAdminClient } from '../lib/supabase.js';
import { ok, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { sendOrderConfirmation, sendAdminNotification } from '../lib/email.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `payments-verify:${ip}`, max: 10, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many verification requests. Please wait.', limit.headers);

  try {
    const body = JSON.parse(event.body || '{}');
    const razorpay_order_id = body.razorpay_order_id || body.razorpayOrderId;
    const razorpay_payment_id = body.razorpay_payment_id || body.razorpayPaymentId;
    const razorpay_signature = body.razorpay_signature || body.razorpaySignature;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return badRequest('Missing payment verification fields');
    }

    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!razorpayKeySecret) return badRequest('Payment not configured');

    const crypto = await import('crypto');
    const expectedSig = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      return badRequest('Invalid payment signature');
    }

    const supabase = getClient();

    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('razorpay_order_id', razorpay_order_id)
      .single();

    if (!order) return badRequest('Order not found');
    if (order.deleted_at) return badRequest('Order not found');
    if (order.payment_status === 'paid') return ok({ message: 'Payment already verified', orderId: order.id });

    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        razorpay_payment_id: razorpay_payment_id,
        status: 'confirmed'
      })
      .eq('id', order.id);

    const adminClient = getAdminClient();
    const { data: fullOrder } = await adminClient
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', order.id)
      .single();

    if (fullOrder) {
      sendOrderConfirmation(fullOrder, fullOrder.order_items || []).catch(e => console.error('Email error:', e));
      sendAdminNotification(fullOrder).catch(e => console.error('Admin email error:', e));
    }

    return ok({ message: 'Payment verified', orderId: order.id });
  } catch (e) {
    return serverError(e);
  }
}
