import { getAdminClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { created, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';
import { isValidEmail, sanitize } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `auth-signup:${ip}`, max: 5, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many signup attempts. Please wait a minute.', limit.headers);

  try {
    const { email, password, fullName } = JSON.parse(event.body || '{}');
    if (!email || !password) return badRequest('Email and password required');
    if (!isValidEmail(email)) return badRequest('Invalid email format');
    if (password.length < 8) return badRequest('Password must be at least 8 characters');

    const supabase = getAdminClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: sanitize(fullName || '') }
    });

    if (error) return badRequest(error.message);

    if (fullName) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email,
        full_name: sanitize(fullName)
      });
    }

    return created({ user: { id: data.user.id, email } });
  } catch (e) {
    return serverError(e);
  }
}
