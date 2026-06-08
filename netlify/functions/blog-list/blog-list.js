import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { ok, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, author, image_url, published_at')
      .eq('published', true)
      .order('published_at', { ascending: false });

    if (error) return badRequest(error.message);
    return ok(data);
  } catch (e) {
    return serverError(e);
  }
}
