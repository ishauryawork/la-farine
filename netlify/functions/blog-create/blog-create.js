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
    const missing = requireFields(body, ['title', 'slug', 'content']);
    if (missing) return badRequest(missing);

    const allowedFields = ['title', 'slug', 'excerpt', 'content', 'image_url', 'published'];
    const data = {};
    allowedFields.forEach(f => {
      if (body[f] !== undefined) data[f] = body[f];
    });
    data.author = auth.user.email || auth.user.user_metadata?.full_name || 'Admin';

    if (typeof data.title === 'string') data.title = sanitize(data.title).slice(0, 300);
    if (typeof data.slug === 'string') data.slug = sanitize(data.slug).slice(0, 200);
    if (typeof data.excerpt === 'string') data.excerpt = sanitize(data.excerpt).slice(0, 500);
    if (typeof data.content === 'string') data.content = sanitize(data.content).slice(0, 50000);
    if (typeof data.image_url === 'string') data.image_url = sanitize(data.image_url).slice(0, 1000);

    const supabase = getClient();
    const { data: post, error } = await supabase
      .from('blog_posts')
      .insert(data)
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(post);
  } catch (e) {
    return serverError(e);
  }
}
