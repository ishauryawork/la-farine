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
    if (!id || typeof id !== 'string') return badRequest('Invalid post ID');

    const body = JSON.parse(event.body || '{}');
    const allowedFields = ['title', 'slug', 'excerpt', 'content', 'image_url', 'published'];
    const updates = {};
    allowedFields.forEach(f => {
      if (body[f] !== undefined) updates[f] = body[f];
    });

    if (Object.keys(updates).length === 0) return badRequest('No fields to update');

    if (typeof updates.title === 'string') updates.title = sanitize(updates.title).slice(0, 300);
    if (typeof updates.slug === 'string') updates.slug = sanitize(updates.slug).slice(0, 200);
    if (typeof updates.excerpt === 'string') updates.excerpt = sanitize(updates.excerpt).slice(0, 500);
    if (typeof updates.content === 'string') updates.content = sanitize(updates.content).slice(0, 50000);
    if (typeof updates.image_url === 'string') updates.image_url = sanitize(updates.image_url).slice(0, 1000);

    const supabase = getClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return badRequest(error.message);
    if (!data) return notFound('Post not found');
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}