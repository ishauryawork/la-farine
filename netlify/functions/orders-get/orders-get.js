import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { ok, unauthorized, notFound, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const id = event.queryStringParameters?.id || event.path?.split('/').pop();
    const supabase = getClient();

    const { data: order, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .single();

    if (error || !order) return notFound('Order not found');
    if (order.user_id !== user.id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single();
      if (!profile?.is_admin) return unauthorized();
    }

    return ok(order);
  } catch (e) {
    return serverError(e);
  }
}
