import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { noContent, unauthorized, forbidden, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const id = event.queryStringParameters?.id;
    if (!id) return badRequest('Gallery ID required');

    const supabase = getClient();
    const { error } = await supabase.from('gallery').delete().eq('id', id);

    if (error) return badRequest(error.message);
    return noContent();
  } catch (e) {
    return serverError(e);
  }
}
