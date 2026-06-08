import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { created, unauthorized, forbidden, badRequest, serverError } from '../lib/response.js';
import { requireFields } from '../lib/validation.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const body = JSON.parse(event.body || '{}');
    const missing = requireFields(body, ['title', 'slug', 'content']);
    if (missing) return badRequest(missing);

    const supabase = getClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .insert({ ...body, author: auth.user.email })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created(data);
  } catch (e) {
    return serverError(e);
  }
}
