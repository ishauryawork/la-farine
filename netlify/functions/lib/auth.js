import { getClient, getAdminClient } from './supabase.js';

export async function getUserFromToken(token) {
  if (!token) return null;
  const supabase = getClient();
  const { data, error } = await supabase.auth.getUser(token.replace('Bearer ', ''));
  if (error || !data?.user) return null;
  return data.user;
}

export async function requireAdmin(token) {
  const user = await getUserFromToken(token);
  if (!user) return { error: 'Unauthorized', status: 401 };
  const supabase = getClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single();
  if (!profile?.is_admin) return { error: 'Forbidden', status: 403 };
  return { user, profile };
}

export async function createAdminClient() {
  return getAdminClient();
}
