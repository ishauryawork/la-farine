import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { created, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';
import { isValidEmail, sanitize } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `newsletter:${ip}`, max: 3, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many attempts. Please wait a minute.', limit.headers);

  try {
    const { email } = JSON.parse(event.body || '{}');
    if (!email || !isValidEmail(email)) return badRequest('Valid email required');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email: sanitize(email).slice(0, 200) }, { onConflict: 'email' })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(data);
  } catch (e) {
    return serverError(e);
  }
}
