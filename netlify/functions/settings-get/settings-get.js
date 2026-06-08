import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('*');

    if (error) return badRequest(error.message);
    const settings = {};
    data.forEach(s => { settings[s.key] = s.value; });
    return ok(settings);
  } catch (e) {
    return serverError(e);
  }
}
