import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { ok, unauthorized, forbidden, badRequest, notFound, serverError } from '../lib/response.js';
import { sanitize } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const id = event.queryStringParameters?.id || event.path?.split('/').pop();
    if (!id || typeof id !== 'string') return badRequest('Invalid product ID');

    const body = JSON.parse(event.body || '{}');
    const allowedFields = ['name', 'slug', 'description', 'category', 'price_cents', 'image_url', 'is_available', 'is_featured', 'allergens', 'ingredients'];
    const updates = {};
    allowedFields.forEach(f => {
      if (body[f] !== undefined) updates[f] = body[f];
    });

    if (Object.keys(updates).length === 0) return badRequest('No fields to update');

    if (typeof updates.name === 'string') updates.name = sanitize(updates.name).slice(0, 200);
    if (typeof updates.slug === 'string') updates.slug = sanitize(updates.slug).slice(0, 200);
    if (typeof updates.description === 'string') updates.description = sanitize(updates.description).slice(0, 2000);
    if (typeof updates.category === 'string') updates.category = sanitize(updates.category).slice(0, 100);
    if (typeof updates.image_url === 'string') updates.image_url = sanitize(updates.image_url).slice(0, 1000);
    if (typeof updates.allergens === 'string') updates.allergens = sanitize(updates.allergens).slice(0, 500);
    if (typeof updates.ingredients === 'string') updates.ingredients = sanitize(updates.ingredients).slice(0, 2000);
    if (updates.price_cents !== undefined && (typeof updates.price_cents !== 'number' || updates.price_cents < 0)) return badRequest('Invalid price');

    const supabase = getClient();
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return badRequest(error.message);
    if (!data) return notFound('Product not found');
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
