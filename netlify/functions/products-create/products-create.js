import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { created, unauthorized, forbidden, badRequest, serverError } from '../lib/response.js';
import { requireFields, sanitize } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const body = JSON.parse(event.body || '{}');
    const missing = requireFields(body, ['name', 'slug', 'category', 'price_cents']);
    if (missing) return badRequest(missing);

    const allowedFields = ['name', 'slug', 'description', 'category', 'price_cents', 'image_url', 'is_available', 'is_featured', 'allergens', 'ingredients'];
    const data = {};
    allowedFields.forEach(f => {
      if (body[f] !== undefined) data[f] = body[f];
    });

    if (typeof data.name === 'string') data.name = sanitize(data.name).slice(0, 200);
    if (typeof data.slug === 'string') data.slug = sanitize(data.slug).slice(0, 200);
    if (typeof data.description === 'string') data.description = sanitize(data.description).slice(0, 2000);
    if (typeof data.category === 'string') data.category = sanitize(data.category).slice(0, 100);
    if (typeof data.image_url === 'string') data.image_url = sanitize(data.image_url).slice(0, 1000);
    if (typeof data.allergens === 'string') data.allergens = sanitize(data.allergens).slice(0, 500);
    if (typeof data.ingredients === 'string') data.ingredients = sanitize(data.ingredients).slice(0, 2000);
    if (typeof data.price_cents !== 'number' || data.price_cents < 0) return badRequest('Invalid price');

    const supabase = getClient();
    const { data: product, error } = await supabase
      .from('products')
      .insert(data)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(product);
  } catch (e) {
    return serverError(e);
  }
}
