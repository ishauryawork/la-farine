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

    const body = JSON.parse(event.body || '{}');
    const allowedFields = ['full_name', 'phone', 'address_line1', 'address_line2', 'city', 'state', 'pincode'];
    const updates = {};
    allowedFields.forEach(f => { if (body[f] !== undefined) updates[f] = body[f]; });

    if (Object.keys(updates).length === 0) return badRequest('No fields to update');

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
