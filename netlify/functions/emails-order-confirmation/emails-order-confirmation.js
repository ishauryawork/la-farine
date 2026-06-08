import { getAdminClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';
import { sendOrderConfirmation } from '../lib/email.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const { order_id } = JSON.parse(event.body || '{}');
    if (!order_id) return badRequest('order_id required');

    const supabase = getAdminClient();
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', order_id)
      .single();

    if (error || !order) return badRequest('Order not found');

    await sendOrderConfirmation(order, order.order_items || []);

    return ok({ sent: true });
  } catch (e) {
    return serverError(e);
  }
}
