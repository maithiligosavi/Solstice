import { pool } from '../config/db.js';
import { env } from '../config/env.js';

export const ALLOWED_ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const ALLOWED_PAYMENT_STATUSES = [
  'Pending',
  'Paid',
  'Failed',
  'Refunded',
];

export const ALLOWED_PAYMENT_METHODS = ['Cash on Delivery'];

function formatOrderRow(row, items = []) {
  return {
    id: Number(row.id),
    order_number: row.order_number,
    user_id: Number(row.user_id),
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    customer_phone: row.customer_phone,
    shipping_address: row.shipping_address,
    delivery_notes: row.delivery_notes || null,
    subtotal: Number(row.subtotal),
    discount_amount: Number(row.discount_amount),
    shipping_charge: Number(row.shipping_charge),
    total_amount: Number(row.total_amount),
    payment_method: row.payment_method,
    payment_status: row.payment_status,
    transaction_id: row.transaction_id || null,
    order_status: row.order_status,
    estimated_delivery_date: row.estimated_delivery_date
      ? row.estimated_delivery_date instanceof Date
        ? row.estimated_delivery_date.toISOString().slice(0, 10)
        : String(row.estimated_delivery_date).slice(0, 10)
      : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    item_count: items.reduce((sum, item) => sum + item.quantity, 0),
    items,
  };
}

function formatOrderItemRow(row) {
  return {
    id: Number(row.id),
    order_id: Number(row.order_id),
    product_id: row.product_id !== null ? Number(row.product_id) : null,
    product_name: row.product_name,
    product_image: row.product_image,
    selected_size: row.selected_size,
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    original_unit_price:
      row.original_unit_price !== null && row.original_unit_price !== undefined
        ? Number(row.original_unit_price)
        : null,
    line_total: Number(row.line_total),
    created_at: row.created_at,
  };
}

async function fetchItemsByOrderIds(orderIds, executor = pool) {
  if (!orderIds || orderIds.length === 0) {
    return new Map();
  }

  const placeholders = orderIds.map(() => '?').join(', ');
  const [rows] = await executor.query(
    `SELECT
       id,
       order_id,
       product_id,
       product_name,
       product_image,
       selected_size,
       quantity,
       unit_price,
       original_unit_price,
       line_total,
       created_at
     FROM order_items
     WHERE order_id IN (${placeholders})
     ORDER BY id ASC`,
    orderIds
  );

  const map = new Map();
  for (const row of rows) {
    const orderId = Number(row.order_id);
    if (!map.has(orderId)) {
      map.set(orderId, []);
    }
    map.get(orderId).push(formatOrderItemRow(row));
  }
  return map;
}

/**
 * Creates a real order from the authenticated user's persistent MySQL cart
 * inside an atomic database transaction, preserving historical prices and
 * decrementing product stock.
 */
export async function createOrderFromCart({
  userId,
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  deliveryNotes = null,
  paymentMethod = 'Cash on Delivery',
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [cartRows] = await conn.query(
      'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
      [userId]
    );
    if (cartRows.length === 0) {
      const err = new Error('Your shopping cart is empty.');
      err.status = 400;
      throw err;
    }
    const cartId = Number(cartRows[0].id);

    const [cartItems] = await conn.query(
      `SELECT
         ci.id AS cart_item_id,
         ci.product_id,
         ci.selected_size,
         ci.quantity,
         p.name,
         p.price,
         p.original_price,
         p.image,
         p.stock_quantity,
         p.is_active
       FROM cart_items ci
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ?
       FOR UPDATE`,
      [cartId]
    );

    if (cartItems.length === 0) {
      const err = new Error('Your shopping cart is empty.');
      err.status = 400;
      throw err;
    }

    let subtotal = 0;
    const preparedItems = [];

    for (const item of cartItems) {
      const qty = Number(item.quantity);
      const stock = Number(item.stock_quantity);
      const unitPrice = Number(item.price);
      const originalUnitPrice =
        item.original_price !== null && item.original_price !== undefined
          ? Number(item.original_price)
          : null;

      if (!item.is_active) {
        const err = new Error(
          `"${item.name}" is no longer available. Please remove it from your cart.`
        );
        err.status = 400;
        throw err;
      }

      if (stock < qty) {
        const err = new Error(
          `Insufficient stock for "${item.name}". Only ${stock} pair${stock === 1 ? '' : 's'} left.`
        );
        err.status = 400;
        throw err;
      }

      const lineTotal = Math.round(unitPrice * qty * 100) / 100;
      subtotal += lineTotal;

      preparedItems.push({
        productId: Number(item.product_id),
        productName: item.name,
        productImage: item.image,
        selectedSize: item.selected_size,
        quantity: qty,
        unitPrice,
        originalUnitPrice,
        lineTotal,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const discountAmount = 0;
    const { shippingCharge: configuredShipping, freeShippingThreshold } =
      env.shop;
    const shippingCharge =
      subtotal >= freeShippingThreshold ? 0 : configuredShipping;
    const totalAmount =
      Math.round((subtotal - discountAmount + shippingCharge) * 100) / 100;

    const tempOrderNumber = `SOL-TMP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const estimatedDelivery = new Date();
    estimatedDelivery.setUTCDate(estimatedDelivery.getUTCDate() + 7);
    const estimatedDeliveryDate = estimatedDelivery.toISOString().slice(0, 10);

    const [orderResult] = await conn.query(
      `INSERT INTO orders (
         order_number,
         user_id,
         customer_name,
         customer_email,
         customer_phone,
         shipping_address,
         delivery_notes,
         subtotal,
         discount_amount,
         shipping_charge,
         total_amount,
         payment_method,
         payment_status,
         transaction_id,
         order_status,
         estimated_delivery_date
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', NULL, 'Pending', ?)`,
      [
        tempOrderNumber,
        userId,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        deliveryNotes || null,
        subtotal,
        discountAmount,
        shippingCharge,
        totalAmount,
        paymentMethod,
        estimatedDeliveryDate,
      ]
    );

    const orderId = Number(orderResult.insertId);
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `SOL-${datePart}-${String(orderId).padStart(4, '0')}`;

    await conn.query('UPDATE orders SET order_number = ? WHERE id = ?', [
      orderNumber,
      orderId,
    ]);

    for (const item of preparedItems) {
      await conn.query(
        `INSERT INTO order_items (
           order_id,
           product_id,
           product_name,
           product_image,
           selected_size,
           quantity,
           unit_price,
           original_unit_price,
           line_total
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.productName,
          item.productImage,
          item.selectedSize,
          item.quantity,
          item.unitPrice,
          item.originalUnitPrice,
          item.lineTotal,
        ]
      );

      await conn.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);

    await conn.commit();

    return getUserOrderById(orderId, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Fetches orders belonging strictly to the authenticated customer.
 */
export async function listUserOrders(userId, { page = 1, limit = 10 } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    'SELECT COUNT(*) AS total FROM orders WHERE user_id = ?',
    [userId]
  );
  const total = Number(countRow?.total || 0);

  const [rows] = await pool.query(
    `SELECT *
     FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [userId, safeLimit, offset]
  );

  const orderIds = rows.map((r) => Number(r.id));
  const itemsMap = await fetchItemsByOrderIds(orderIds);

  return {
    orders: rows.map((row) =>
      formatOrderRow(row, itemsMap.get(Number(row.id)) || [])
    ),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

/**
 * Fetches a single order only if it belongs to the given userId.
 */
export async function getUserOrderById(orderId, userId) {
  const [rows] = await pool.query(
    'SELECT * FROM orders WHERE id = ? AND user_id = ? LIMIT 1',
    [orderId, userId]
  );
  if (rows.length === 0) {
    return null;
  }

  const itemsMap = await fetchItemsByOrderIds([Number(rows[0].id)]);
  return formatOrderRow(rows[0], itemsMap.get(Number(rows[0].id)) || []);
}

/**
 * Admin: Lists all orders with search (order ID/number, customer name, email),
 * filters (order status, payment status, date), sorting, and pagination.
 */
export async function listAdminOrders({
  search = '',
  orderStatus = 'all',
  paymentStatus = 'all',
  dateFilter = 'all',
  sort = 'newest',
  page = 1,
  limit = 10,
} = {}) {
  const conditions = [];
  const params = [];

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const numericId = Number(trimmedSearch.replace(/^#/, ''));
    const likePattern = `%${trimmedSearch}%`;
    if (Number.isInteger(numericId) && numericId > 0) {
      conditions.push(
        '(o.id = ? OR o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)'
      );
      params.push(
        numericId,
        likePattern,
        likePattern,
        likePattern,
        likePattern,
        likePattern
      );
    } else {
      conditions.push(
        '(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)'
      );
      params.push(
        likePattern,
        likePattern,
        likePattern,
        likePattern,
        likePattern
      );
    }
  }

  if (
    orderStatus &&
    orderStatus !== 'all' &&
    ALLOWED_ORDER_STATUSES.includes(orderStatus)
  ) {
    conditions.push('o.order_status = ?');
    params.push(orderStatus);
  }

  if (
    paymentStatus &&
    paymentStatus !== 'all' &&
    ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)
  ) {
    conditions.push('o.payment_status = ?');
    params.push(paymentStatus);
  }

  switch (dateFilter) {
    case 'today':
      conditions.push('DATE(o.created_at) = CURDATE()');
      break;
    case '7d':
      conditions.push('o.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
      break;
    case '30d':
      conditions.push('o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
      break;
    case 'this_month':
      conditions.push(
        'YEAR(o.created_at) = YEAR(CURDATE()) AND MONTH(o.created_at) = MONTH(CURDATE())'
      );
      break;
    default:
      break;
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderClause =
    sort === 'oldest'
      ? 'ORDER BY o.created_at ASC, o.id ASC'
      : 'ORDER BY o.created_at DESC, o.id DESC';

  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     ${whereClause}`,
    params
  );
  const total = Number(countRow?.total || 0);

  const [statusRows] = await pool.query(
    `SELECT order_status, COUNT(*) AS count
     FROM orders
     GROUP BY order_status`
  );

  const [rows] = await pool.query(
    `SELECT
       o.*,
       u.full_name AS account_name,
       u.email AS account_email
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     ${whereClause}
     ${orderClause}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const orderIds = rows.map((r) => Number(r.id));
  const itemsMap = await fetchItemsByOrderIds(orderIds);

  const statusCounts = {
    all: 0,
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  for (const row of statusRows) {
    const count = Number(row.count) || 0;
    statusCounts.all += count;
    if (row.order_status in statusCounts) {
      statusCounts[row.order_status] = count;
    }
  }

  return {
    orders: rows.map((row) =>
      formatOrderRow(row, itemsMap.get(Number(row.id)) || [])
    ),
    statusCounts,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

/**
 * Admin: Fetches full order details including customer, items, payment, and delivery info.
 */
export async function getAdminOrderById(orderId) {
  const [rows] = await pool.query(
    `SELECT
       o.*,
       u.full_name AS account_name,
       u.email AS account_email,
       u.phone AS account_phone
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     WHERE o.id = ?
     LIMIT 1`,
    [orderId]
  );

  if (rows.length === 0) {
    return null;
  }

  const itemsMap = await fetchItemsByOrderIds([Number(rows[0].id)]);
  return formatOrderRow(rows[0], itemsMap.get(Number(rows[0].id)) || []);
}

/**
 * Admin: Updates order_status (never mutating payment_status without verified payment)
 * and logs the action in admin_audit_logs. Restores product stock if cancelled.
 */
export async function updateAdminOrderStatus({ id, orderStatus, adminId }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      'SELECT * FROM orders WHERE id = ? LIMIT 1 FOR UPDATE',
      [id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return { notFound: true };
    }

    const existing = rows[0];
    if (
      existing.order_status === 'Cancelled' &&
      orderStatus !== 'Cancelled'
    ) {
      await conn.rollback();
      const err = new Error(
        'Cancelled orders cannot be reopened. Please create a new order instead.'
      );
      err.status = 400;
      throw err;
    }

    if (existing.order_status !== orderStatus) {
      await conn.query('UPDATE orders SET order_status = ? WHERE id = ?', [
        orderStatus,
        id,
      ]);

      // Restore stock when cancelling an active order
      if (orderStatus === 'Cancelled' && existing.order_status !== 'Cancelled') {
        const [items] = await conn.query(
          'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
          [id]
        );
        for (const item of items) {
          if (item.product_id !== null) {
            await conn.query(
              'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
              [Number(item.quantity), Number(item.product_id)]
            );
          }
        }
      }

      await conn.query(
        `INSERT INTO admin_audit_logs (admin_id, action, target_type, target_id, details)
         VALUES (?, ?, ?, ?, ?)`,
        [
          adminId,
          'UPDATE_ORDER_STATUS',
          'order',
          id,
          JSON.stringify({
            orderNumber: existing.order_number,
            previousStatus: existing.order_status,
            newStatus: orderStatus,
          }),
        ]
      );
    }

    await conn.commit();
    const updated = await getAdminOrderById(id);
    return { order: updated };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
