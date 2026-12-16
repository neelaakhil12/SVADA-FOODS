const ADMIN_PAGES = new Set(['admin', 'admin-login', 'admin-reset-password']);

function isAdminRoute() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.startsWith('/admin');
}

function getFbq() {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return null;
  }
  return window.fbq;
}

/**
 * Safely dispatches a standard Meta Pixel event, skipping all admin routes.
 */
export function trackMetaEvent(eventName, params) {
  if (isAdminRoute()) return;
  const fbq = getFbq();
  if (!fbq) return;

  if (params) {
    fbq('track', eventName, params);
  } else {
    fbq('track', eventName);
  }
}

/**
 * Tracks an SPA PageView when navigating between non-admin pages.
 */
export function trackPageView(page) {
  if (ADMIN_PAGES.has(page)) return;
  trackMetaEvent('PageView');
}

/**
 * Tracks a product detail view.
 */
export function trackViewContent(product, price) {
  if (!product) return;
  trackMetaEvent('ViewContent', {
    content_ids: [String(product.id)],
    content_name: product.name,
    content_category: product.category || '',
    content_type: 'product',
    value: Number(price) || 0,
    currency: 'INR'
  });
}

/**
 * Tracks adding a product to the shopping cart.
 */
export function trackAddToCart(product, unitPrice, quantity = 1) {
  if (!product) return;
  const qty = Number(quantity) || 1;
  const price = Number(unitPrice) || 0;
  trackMetaEvent('AddToCart', {
    content_ids: [String(product.id)],
    content_name: product.name,
    content_category: product.category || '',
    content_type: 'product',
    value: price * qty,
    currency: 'INR'
  });
}

function formatCartContents(items, getProductPrice) {
  const contents = [];
  const contentIds = [];
  let numItems = 0;

  for (const item of items) {
    const id = String(item.product.id);
    const quantity = Number(item.quantity) || 1;
    const itemPrice = typeof item.price === 'number'
      ? item.price
      : (getProductPrice ? Number(getProductPrice(item.product, item.weight)) || 0 : 0);

    contentIds.push(id);
    contents.push({ id, quantity, item_price: itemPrice });
    numItems += quantity;
  }

  return { contentIds, contents, numItems };
}

/**
 * Tracks starting the checkout flow from the cart.
 */
export function trackInitiateCheckout(cartItems, totalAmount, getProductPrice) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) return;
  const { contentIds, contents, numItems } = formatCartContents(cartItems, getProductPrice);

  trackMetaEvent('InitiateCheckout', {
    content_ids: contentIds,
    contents,
    content_type: 'product',
    num_items: numItems,
    value: Number(totalAmount) || 0,
    currency: 'INR'
  });
}

/**
 * Tracks a completed purchase (Razorpay online payment or WhatsApp checkout).
 */
export function trackPurchase({ items, totalAmount, getProductPrice, orderId, paymentMethod }) {
  if (!Array.isArray(items) || items.length === 0) return;
  const { contentIds, contents, numItems } = formatCartContents(items, getProductPrice);

  const payload = {
    content_ids: contentIds,
    contents,
    content_type: 'product',
    num_items: numItems,
    value: Number(totalAmount) || 0,
    currency: 'INR'
  };

  if (orderId) payload.order_id = String(orderId);
  if (paymentMethod) payload.payment_method = paymentMethod;

  trackMetaEvent('Purchase', payload);
}
