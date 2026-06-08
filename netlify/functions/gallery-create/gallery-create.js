import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { created, unauthorized, forbidden, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const body = JSON.parse(event.body || '{}');
    if (!body.image_url) return badRequest('Image URL required');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('gallery')
      .insert(body)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(data);
  } catch (e) {
    return serverError(e);
  }
}
