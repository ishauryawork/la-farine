import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { ok, unauthorized, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const supabase = getClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return ok({ id: user.id, email: user.email, ...profile });
  } catch (e) {
    return serverError(e);
  }
}
