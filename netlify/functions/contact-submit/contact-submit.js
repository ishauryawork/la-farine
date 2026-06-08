import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { created, badRequest, serverError } from '../lib/response.js';
import { requireFields } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const body = JSON.parse(event.body || '{}');
    const missing = requireFields(body, ['name', 'email', 'message']);
    if (missing) return badRequest(missing);

    const supabase = getClient();
    const { data, error } = await supabase
      .from('contact_messages')
      .insert(body)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(data);
  } catch (e) {
    return serverError(e);
  }
}
