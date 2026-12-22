import { pool } from '../config/db.js';
import { env } from '../config/env.js';

function parseSizes(rawSizes) {
  if (Array.isArray(rawSizes)) {
    return rawSizes.map(String);
  }
  if (typeof rawSizes === 'string') {
    try {
      const parsed = JSON.parse(rawSizes);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function calculateCartSummary(items) {
  let itemCount = 0;
  let subtotal = 0;
  let discount = 0;

  for (const item of items) {
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;
    if (item.original_price && item.original_price > item.price) {
      discount += (item.original_price - item.price) * item.quantity;
    }
  }

  const { shippingCharge: configuredShipping, freeShippingThreshold } = env.shop;
  const shippingCharge =
    items.length === 0
      ? 0
      : subtotal >= freeShippingThreshold
        ? 0
        : configuredShipping;

  const estimatedTotal = Math.round((subtotal + shippingCharge) * 100) / 100;

  return {
    itemCount,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shippingCharge,
    freeShippingThreshold,
    estimatedTotal,
    shippingPolicy: `Complimentary shipping on orders of ₹${freeShippingThreshold.toLocaleString('en-IN')} or more; flat ₹${configuredShipping} otherwise.`,
  };
}

export async function getOrCreateCartId(userId) {
  const [existing] = await pool.query(
    'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
    [userId]
  );

  if (existing.length > 0) {
    return Number(existing[0].id);
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO carts (user_id) VALUES (?)',
      [userId]
    );
    return Number(result.insertId);
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      const [retry] = await pool.query(
        'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
        [userId]
      );
      if (retry.length > 0) {
        return Number(retry[0].id);
      }
    }
    throw err;
  }
}

export async function getUserCart(userId) {
  const cartId = await getOrCreateCartId(userId);

  const [rows] = await pool.query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.product_id,
       ci.selected_size,
       ci.quantity,
       ci.created_at,
       ci.updated_at,
       p.name,
       p.description,
       p.category,
       p.price,
       p.original_price,
       p.image,
       p.sizes,
       p.stock_quantity,
       p.is_active
     FROM cart_items ci
     INNER JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC, ci.id DESC`,
    [cartId]
  );

  const items = rows.map((row) => {
    const price = Number(row.price);
    const originalPrice =
      row.original_price !== null && row.original_price !== undefined
        ? Number(row.original_price)
        : null;
    const quantity = Number(row.quantity);

    return {
      id: Number(row.id),
      cart_id: Number(row.cart_id),
      product_id: Number(row.product_id),
      selected_size: row.selected_size,
      quantity,
      name: row.name,
      description: row.description,
      category: row.category,
      price,
      original_price: originalPrice,
      line_total: Math.round(price * quantity * 100) / 100,
      image: row.image,
      sizes: parseSizes(row.sizes),
      stock_quantity: Number(row.stock_quantity),
      is_active: Boolean(row.is_active),
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  });

  return {
    cartId,
    items,
    summary: calculateCartSummary(items),
  };
}

export async function findCartItemForUser(cartItemId, userId) {
  const [rows] = await pool.query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.product_id,
       ci.selected_size,
       ci.quantity,
       p.name,
       p.stock_quantity,
       p.is_active
     FROM cart_items ci
     INNER JOIN carts c ON c.id = ci.cart_id
     INNER JOIN products p ON p.id = ci.product_id
     WHERE ci.id = ? AND c.user_id = ?
     LIMIT 1`,
    [cartItemId, userId]
  );

  if (rows.length === 0) {
    return null;
  }

  return {
    id: Number(rows[0].id),
    cart_id: Number(rows[0].cart_id),
    product_id: Number(rows[0].product_id),
    selected_size: rows[0].selected_size,
    quantity: Number(rows[0].quantity),
    name: rows[0].name,
    stock_quantity: Number(rows[0].stock_quantity),
    is_active: Boolean(rows[0].is_active),
  };
}

export async function findExistingCartItem(cartId, productId, selectedSize) {
  const [rows] = await pool.query(
    `SELECT id, quantity
     FROM cart_items
     WHERE cart_id = ? AND product_id = ? AND selected_size = ?
     LIMIT 1`,
    [cartId, productId, selectedSize]
  );
  if (rows.length === 0) {
    return null;
  }
  return {
    id: Number(rows[0].id),
    quantity: Number(rows[0].quantity),
  };
}

export async function insertCartItem({ cartId, productId, selectedSize, quantity }) {
  const [result] = await pool.query(
    `INSERT INTO cart_items (cart_id, product_id, selected_size, quantity)
     VALUES (?, ?, ?, ?)`,
    [cartId, productId, selectedSize, quantity]
  );
  return Number(result.insertId);
}

export async function updateCartItemQuantityById(cartItemId, quantity) {
  await pool.query(
    'UPDATE cart_items SET quantity = ? WHERE id = ?',
    [quantity, cartItemId]
  );
}

export async function deleteCartItemById(cartItemId) {
  const [result] = await pool.query(
    'DELETE FROM cart_items WHERE id = ?',
    [cartItemId]
  );
  return result.affectedRows > 0;
}

export async function clearUserCart(userId) {
  const cartId = await getOrCreateCartId(userId);
  await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
}
