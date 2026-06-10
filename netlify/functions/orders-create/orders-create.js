import { getClient } from '../lib/supabase.js';
import { handleCors } from '../lib/cors.js';
import { getUserFromToken } from '../lib/auth.js';
import { created, unauthorized, badRequest, serverError, tooManyRequests } from '../lib/response.js';
import { rateLimit, getClientKey } from '../lib/rate-limit.js';
import { isValidPhone, isValidPincode, sanitize } from '../lib/validation.js';

const DELIVERY_FEE_THRESHOLD = 30000;
const DELIVERY_FEE_AMOUNT = 5000;
const MAX_ITEMS_PER_ORDER = 50;
const MAX_QTY_PER_ITEM = 20;

export async function handler(event, context) {
  const cors = handleCors(context);
  if (cors) return cors;

  const ip = getClientKey(event);
  const limit = rateLimit({ key: `orders-create:${ip}`, max: 5, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests('Too many orders. Please wait a minute.', limit.headers);

  try {
    const user = await getUserFromToken(event.headers.authorization);
    if (!user) return unauthorized();

    const body = JSON.parse(event.body || '{}');
    const { items, type, customer_name, customer_phone, delivery_address, delivery_city, delivery_pincode, delivery_notes, preferred_time } = body;

    if (!items || !items.length) return badRequest('Order must have items');
    if (items.length > MAX_ITEMS_PER_ORDER) return badRequest(`Maximum ${MAX_ITEMS_PER_ORDER} items per order`);

    for (const item of items) {
      if (!item.slug || typeof item.slug !== 'string') return badRequest('Invalid item slug');
      const qty = Math.floor(Number(item.quantity) || 0);
      if (qty < 1 || qty > MAX_QTY_PER_ITEM) return badRequest(`Quantity must be 1-${MAX_QTY_PER_ITEM}`);
    }

    if (customer_phone && !isValidPhone(customer_phone)) return badRequest('Invalid phone number');
    if (delivery_pincode && !isValidPincode(delivery_pincode)) return badRequest('Invalid pincode (must be 6 digits)');

    if (type === 'delivery') {
      if (!delivery_address || !delivery_city || !delivery_pincode) {
        return badRequest('Delivery orders require address, city, and pincode');
      }
    }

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

    const calculatedDeliveryFee = type === 'delivery' ? (calculatedSubtotal >= DELIVERY_FEE_THRESHOLD ? 0 : DELIVERY_FEE_AMOUNT) : 0;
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
        status: 'pending_payment',
        order_type: type || 'pickup',
        customer_name: sanitize(customer_name || profile?.full_name || '').slice(0, 200),
        customer_phone: customer_phone || profile?.phone,
        customer_email: user.email,
        subtotal_cents: calculatedSubtotal,
        delivery_fee_cents: calculatedDeliveryFee,
        total_cents: calculatedTotal,
        delivery_address: delivery_address ? sanitize(delivery_address).slice(0, 500) : null,
        delivery_city: delivery_city ? sanitize(delivery_city).slice(0, 100) : null,
        delivery_pincode: delivery_pincode || null,
        delivery_notes: delivery_notes ? sanitize(delivery_notes).slice(0, 1000) : null,
        preferred_time: preferred_time || null,
        payment_status: 'pending',
        email_status: 'pending'
      })
      .select()
      .single();

    if (orderError) return badRequest(orderError.message);

    const orderItemsWithOrderId = orderItems.map(i => ({ ...i, order_id: order.id }));
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsWithOrderId);

    if (itemsError) {
      await supabase.from('orders').update({ deleted_at: new Date().toISOString() }).eq('id', order.id);
      return badRequest(itemsError.message);
    }

    return created({ order, items: orderItemsWithOrderId });
  } catch (e) {
    return serverError(e);
  }
}
