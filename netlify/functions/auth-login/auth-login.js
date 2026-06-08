import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const { email, password } = JSON.parse(event.body || '{}');
    if (!email || !password) return badRequest('Email and password required');

    const supabase = getClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) return badRequest(error.message);

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return ok({
      token: data.session.access_token,
      user: { id: data.user.id, email: data.user.email, ...profile }
    });
  } catch (e) {
    return serverError(e);
  }
}
