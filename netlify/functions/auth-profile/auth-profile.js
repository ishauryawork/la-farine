import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { ok, unauthorized, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';
import { isValidPhone, isValidPincode, sanitize } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `auth-profile:${ip}`, max: 10, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many requests. Please wait.', limit.headers);

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const body = JSON.parse(event.body || '{}');
    const allowedFields = ['full_name', 'phone', 'address_line1', 'address_line2', 'city', 'state', 'pincode'];
    const updates = {};
    allowedFields.forEach(f => { if (body[f] !== undefined) updates[f] = body[f]; });

    if (Object.keys(updates).length === 0) return badRequest('No fields to update');

    if (updates.phone && !isValidPhone(updates.phone)) return badRequest('Invalid phone number');
    if (updates.pincode && !isValidPincode(updates.pincode)) return badRequest('Invalid pincode');
    if (updates.full_name) updates.full_name = sanitize(updates.full_name).slice(0, 200);
    if (updates.city) updates.city = sanitize(updates.city).slice(0, 100);
    if (updates.address_line1) updates.address_line1 = sanitize(updates.address_line1).slice(0, 300);
    if (updates.address_line2) updates.address_line2 = sanitize(updates.address_line2).slice(0, 300);

    const supabase = getClient();
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
