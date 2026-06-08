import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, notFound, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const slug = event.queryStringParameters?.slug || event.path?.split('/').pop();
    const supabase = getClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();

    if (error || !data) return notFound('Post not found');
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
