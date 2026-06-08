import { handleCors } from '../lib/cors.js';
import { ok } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;
  return ok({ message: 'Logged out' });
}
