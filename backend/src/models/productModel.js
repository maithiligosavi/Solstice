import { pool } from '../config/db.js';

export const PRODUCT_CATEGORIES = [
  'Sneakers',
  'Heels',
  'Flats',
  'Sandals',
  'Formal Shoes',
  'Sports Shoes',
];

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

function formatProductRow(row) {
  const price = Number(row.price);
  const originalPrice =
    row.original_price !== null && row.original_price !== undefined
      ? Number(row.original_price)
      : null;

  return {
    id: Number(row.id),
    name: row.name,
    description: row.description,
    category: row.category,
    price,
    original_price: originalPrice,
    image: row.image,
    sizes: parseSizes(row.sizes),
    stock_quantity: Number(row.stock_quantity),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function listProducts({ category, search, sort } = {}) {
  const conditions = ['is_active = 1'];
  const params = [];

  if (category && category !== 'All' && PRODUCT_CATEGORIES.includes(category)) {
    conditions.push('category = ?');
    params.push(category);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(name LIKE ? OR description LIKE ? OR category LIKE ?)');
    params.push(term, term, term);
  }

  let orderBy = 'created_at DESC, id DESC';
  if (sort === 'price_asc') {
    orderBy = 'price ASC, id DESC';
  } else if (sort === 'price_desc') {
    orderBy = 'price DESC, id DESC';
  }

  const [rows] = await pool.query(
    `SELECT
       id, name, description, category, price, original_price,
       image, sizes, stock_quantity, is_active, created_at, updated_at
     FROM products
     WHERE ${conditions.join(' AND ')}
     ORDER BY ${orderBy}`,
    params
  );

  return rows.map(formatProductRow);
}

export async function findProductById(productId) {
  const [rows] = await pool.query(
    `SELECT
       id, name, description, category, price, original_price,
       image, sizes, stock_quantity, is_active, created_at, updated_at
     FROM products
     WHERE id = ? AND is_active = 1
     LIMIT 1`,
    [productId]
  );

  if (rows.length === 0) {
    return null;
  }

  return formatProductRow(rows[0]);
}
