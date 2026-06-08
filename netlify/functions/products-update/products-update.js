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
    const id = event.path?.split('/').pop();
    const body = JSON.parse(event.body || '{}');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('products')
      .update(body)
      .eq('id', id)
      .select()
      .single();

    if (error) return badRequest(error.message);
    if (!data) return notFound('Product not found');
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
