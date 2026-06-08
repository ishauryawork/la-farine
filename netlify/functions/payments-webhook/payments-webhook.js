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

      if (paymentId && orderId) {
        const supabase = getAdminClient();

        const { data: order } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('razorpay_order_id', orderId)
          .single();

        if (order) {
          await supabase
            .from('orders')
            .update({ payment_status: 'paid', razorpay_payment_id: paymentId })
            .eq('id', order.id);

          await sendOrderConfirmation(order, order.order_items || []);
          await sendAdminNotification(order);
        }
      }
    }

    return ok({ received: true });
  } catch (e) {
    return serverError(e);
  }
}
