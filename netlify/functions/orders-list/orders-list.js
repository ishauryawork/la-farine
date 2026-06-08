import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { ok, unauthorized, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const supabase = getClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) return badRequest(error.message);
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
