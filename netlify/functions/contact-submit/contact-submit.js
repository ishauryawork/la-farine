import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { created, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { requireFields, isValidEmail, sanitize } from '../lib/validation.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `contact-submit:${ip}`, max: 3, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many contact submissions. Please wait a minute.', limit.headers);

  try {
    const body = JSON.parse(event.body || '{}');
    const missing = requireFields(body, ['name', 'email', 'message']);
    if (missing) return badRequest(missing);
    if (!isValidEmail(body.email)) return badRequest('Invalid email format');

    const clean = {
      name: sanitize(body.name).slice(0, 200),
      email: sanitize(body.email).slice(0, 200),
      message: sanitize(body.message).slice(0, 2000)
    };

    const supabase = getClient();
    const { data, error } = await supabase
      .from('contact_messages')
      .insert(clean)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(data);
  } catch (e) {
    return serverError(e);
  }
}
