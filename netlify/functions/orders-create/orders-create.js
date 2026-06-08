import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { created, unauthorized, badRequest, serverError } from '../lib/response.js';

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const body = JSON.parse(event.body || '{}');
    const { items, type, customer_name, customer_phone, delivery_address, delivery_city, delivery_pincode, delivery_notes, preferred_time, subtotal_cents, delivery_fee_cents, total_cents } = body;

    if (!items || !items.length) return badRequest('Order must have items');

    const supabase = getClient();

    const productSlugs = items.map(i => i.slug);
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .in('slug', productSlugs);

    if (!products || products.length !== productSlugs.length) {
      return badRequest('One or more products not found');
    }

    const productMap = {};
    products.forEach(p => { productMap[p.slug] = p; });

    let calculatedSubtotal = 0;
    const orderItems = items.map(item => {
      const product = productMap[item.slug];
      const qty = Math.max(1, Math.floor(item.quantity || 1));
      calculatedSubtotal += product.price_cents * qty;
      return {
        product_id: product.id,
        product_name: product.name,
        quantity: qty,
        unit_price_cents: product.price_cents
      };
    });

    const threshold = 30000;
    const calculatedDeliveryFee = type === 'delivery' ? (calculatedSubtotal >= threshold ? 0 : 5000) : 0;
    const calculatedTotal = calculatedSubtotal + calculatedDeliveryFee;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'pending',
        order_type: type || 'pickup',
        customer_name: customer_name || profile?.full_name,
        customer_phone: customer_phone || profile?.phone,
        customer_email: user.email,
        subtotal_cents: calculatedSubtotal,
        delivery_fee_cents: calculatedDeliveryFee,
        total_cents: calculatedTotal,
        delivery_address: delivery_address || null,
        delivery_city: delivery_city || null,
        delivery_pincode: delivery_pincode || null,
        delivery_notes: delivery_notes || null,
        preferred_time: preferred_time || null,
        payment_status: 'pending'
      })
      .select()
      .single();

    if (orderError) return badRequest(orderError.message);

    const orderItemsWithOrderId = orderItems.map(i => ({ ...i, order_id: order.id }));
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsWithOrderId);

    if (itemsError) {
      await supabase.from('orders').delete().eq('id', order.id);
      return badRequest(itemsError.message);
    }

    return created({ order, items: orderItemsWithOrderId });
  } catch (e) {
    return serverError(e);
  }
}
