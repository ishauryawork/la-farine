import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { ok, unauthorized, forbidden, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const key = event.queryStringParameters?.key;
    const body = JSON.parse(event.body || '{}');
    if (!key) return badRequest('Setting key required');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ key, value: body.value }, { onConflict: 'key' })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
