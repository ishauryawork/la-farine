import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { ok, unauthorized, forbidden, badRequest, notFound, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const id = event.queryStringParameters?.id || event.path?.split('/').pop();
    const { status } = JSON.parse(event.body || '{}');

    if (!status) return badRequest('Status required');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) return badRequest(error.message);
    if (!data) return notFound('Order not found');
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
