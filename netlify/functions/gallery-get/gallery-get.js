import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order');

    if (error) return badRequest(error.message);
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
