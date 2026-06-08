import { getAdminClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { created, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const { email, password, fullName } = JSON.parse(event.body || '{}');
    if (!email || !password) return badRequest('Email and password required');

    const supabase = getAdminClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName }
    });

    if (error) return badRequest(error.message);

    if (fullName) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email,
        full_name: fullName
      });
    }

    return created({ user: { id: data.user.id, email } });
  } catch (e) {
    return serverError(e);
  }
}
