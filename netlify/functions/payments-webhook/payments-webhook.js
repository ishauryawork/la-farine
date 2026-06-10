import { getAdminClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';
import { sendOrderConfirmation, sendAdminNotification } from '../lib/email.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const payload = JSON.parse(event.body || '{}');
    const eventType = payload.event;

    if (eventType === 'payment.captured') {
      const paymentId = payload.payload?.payment?.entity?.id;
      const orderId = payload.payload?.payment?.entity?.order_id;

      if (!paymentId || !orderId) return ok({ received: true });

      const supabase = getAdminClient();

      const { data: order } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('razorpay_order_id', orderId)
        .single();

      if (!order) return ok({ received: true });
      if (order.deleted_at) return ok({ received: true });
      if (order.payment_status === 'paid') return ok({ received: true, message: 'Already processed' });

      await supabase
        .from('orders')
        .update({ payment_status: 'paid', razorpay_payment_id: paymentId, status: 'confirmed' })
        .eq('id', order.id);

      const { data: fullOrder } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', order.id)
        .single();

      if (fullOrder) {
        await sendOrderConfirmation(fullOrder, fullOrder.order_items || []).catch(e => console.error('Webhook email error:', e));
        await sendAdminNotification(fullOrder).catch(e => console.error('Webhook admin email error:', e));
      }
    }

    if (eventType === 'payment.failed') {
      const orderId = payload.payload?.payment?.entity?.order_id;
      if (!orderId) return ok({ received: true });

      const supabase = getAdminClient();
      await supabase
        .from('orders')
        .update({ payment_status: 'failed', status: 'failed' })
        .eq('razorpay_order_id', orderId)
        .eq('payment_status', 'pending');
    }

    return ok({ received: true });
  } catch (e) {
    return serverError(e);
  }
}
