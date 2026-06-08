import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { requireAdmin } from '../lib/auth.js';
import { ok, unauthorized, forbidden, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const auth = await requireAdmin(event.headers.authorization);
  if (auth.error) return auth.error === 'Unauthorized' ? unauthorized() : forbidden();

  try {
    const supabase = getClient();

    const { count: totalOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });

    const { count: pendingOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    const { count: totalProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    const { count: totalMessages } = await supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true });

    const { count: unreadMessages } = await supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false);

    const { data: recentOrders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    const { data: revenueData } = await supabase
      .from('orders')
      .select('total_cents')
      .eq('payment_status', 'paid');

    const totalRevenue = revenueData?.reduce((sum, o) => sum + o.total_cents, 0) || 0;

    return ok({
      stats: {
        totalOrders,
        pendingOrders,
        totalProducts,
        totalMessages,
        unreadMessages,
        totalRevenue
      },
      recentOrders
    });
  } catch (e) {
    return serverError(e);
  }
}
