import { pool } from '../src/config/db.js';
import { env } from '../src/config/env.js';

async function columnExists(tableName, columnName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [env.db.database, tableName, columnName]
  );
  return rows[0].count > 0;
}

async function indexExists(tableName, indexName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [env.db.database, tableName, indexName]
  );
  return rows[0].count > 0;
}

async function runMigration() {
  console.log(`[migrate] Connected to database '${env.db.database}'...`);

  // 1. Ensure users.role exists
  if (!(await columnExists('users', 'role'))) {
    await pool.query(
      `ALTER TABLE users
       ADD COLUMN role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer' AFTER phone`
    );
    console.log('[migrate] Added column users.role (default: customer).');
  } else {
    console.log('[migrate] Column users.role already exists. Skipping.');
  }

  if (!(await indexExists('users', 'idx_users_role'))) {
    await pool.query(`ALTER TABLE users ADD KEY idx_users_role (role)`);
    console.log('[migrate] Added index idx_users_role.');
  }

  // 1b. Ensure users.is_active exists
  if (!(await columnExists('users', 'is_active'))) {
    await pool.query(
      `ALTER TABLE users
       ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER role`
    );
    console.log('[migrate] Added column users.is_active (default: 1).');
  } else {
    console.log('[migrate] Column users.is_active already exists. Skipping.');
  }

  if (!(await indexExists('users', 'idx_users_active'))) {
    await pool.query(`ALTER TABLE users ADD KEY idx_users_active (is_active)`);
    console.log('[migrate] Added index idx_users_active.');
  }

  // 2. Ensure enquiries.status exists
  if (!(await columnExists('enquiries', 'status'))) {
    await pool.query(
      `ALTER TABLE enquiries
       ADD COLUMN status ENUM('New', 'In Progress', 'Resolved') NOT NULL DEFAULT 'New' AFTER message`
    );
    console.log('[migrate] Added column enquiries.status (default: New).');
  } else {
    console.log('[migrate] Column enquiries.status already exists. Skipping.');
  }

  if (!(await indexExists('enquiries', 'idx_enquiries_status'))) {
    await pool.query(
      `ALTER TABLE enquiries ADD KEY idx_enquiries_status (status)`
    );
    console.log('[migrate] Added index idx_enquiries_status.');
  }

  // 3. Ensure admin_audit_logs table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      admin_id BIGINT UNSIGNED NULL DEFAULT NULL,
      action VARCHAR(80) NOT NULL,
      target_type VARCHAR(40) NOT NULL,
      target_id BIGINT UNSIGNED NULL DEFAULT NULL,
      details JSON NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_audit_admin_id (admin_id),
      KEY idx_audit_created_at (created_at),
      CONSTRAINT fk_audit_admin_id
        FOREIGN KEY (admin_id) REFERENCES users (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table admin_audit_logs.');

  // 4. Ensure products table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(160) NOT NULL,
      description TEXT NOT NULL,
      category ENUM(
        'Sneakers',
        'Heels',
        'Flats',
        'Sandals',
        'Formal Shoes',
        'Sports Shoes'
      ) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      original_price DECIMAL(10, 2) NULL DEFAULT NULL,
      image VARCHAR(500) NOT NULL,
      sizes JSON NOT NULL,
      stock_quantity INT UNSIGNED NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_products_category (category),
      KEY idx_products_active_created (is_active, created_at),
      KEY idx_products_price (price)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table products.');

  // 5. Ensure carts table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS carts (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_carts_user_id (user_id),
      CONSTRAINT fk_carts_user_id
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table carts.');

  // 6. Ensure cart_items table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      cart_id BIGINT UNSIGNED NOT NULL,
      product_id BIGINT UNSIGNED NOT NULL,
      selected_size VARCHAR(30) NOT NULL,
      quantity INT UNSIGNED NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_cart_product_size (cart_id, product_id, selected_size),
      KEY idx_cart_items_cart_id (cart_id),
      KEY idx_cart_items_product_id (product_id),
      CONSTRAINT fk_cart_items_cart_id
        FOREIGN KEY (cart_id) REFERENCES carts (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
      CONSTRAINT fk_cart_items_product_id
        FOREIGN KEY (product_id) REFERENCES products (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table cart_items.');

  // 6b. Ensure orders table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_number VARCHAR(32) NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      customer_name VARCHAR(120) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(30) NOT NULL,
      shipping_address TEXT NOT NULL,
      delivery_notes VARCHAR(500) NULL DEFAULT NULL,
      subtotal DECIMAL(10, 2) NOT NULL,
      discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      shipping_charge DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      total_amount DECIMAL(10, 2) NOT NULL,
      payment_method VARCHAR(60) NOT NULL DEFAULT 'Cash on Delivery',
      payment_status ENUM('Pending', 'Paid', 'Failed', 'Refunded') NOT NULL DEFAULT 'Pending',
      transaction_id VARCHAR(120) NULL DEFAULT NULL,
      order_status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
      estimated_delivery_date DATE NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_orders_order_number (order_number),
      KEY idx_orders_user_id (user_id),
      KEY idx_orders_order_status (order_status),
      KEY idx_orders_payment_status (payment_status),
      KEY idx_orders_created_at (created_at),
      CONSTRAINT fk_orders_user_id
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table orders.');

  if (!(await columnExists('orders', 'estimated_delivery_date'))) {
    await pool.query(
      `ALTER TABLE orders
       ADD COLUMN estimated_delivery_date DATE NULL DEFAULT NULL AFTER order_status`
    );
    console.log('[migrate] Added column orders.estimated_delivery_date.');
  } else {
    console.log('[migrate] Column orders.estimated_delivery_date already exists. Skipping.');
  }

  await pool.query(
    `UPDATE orders
     SET estimated_delivery_date = DATE_ADD(DATE(created_at), INTERVAL 7 DAY)
     WHERE estimated_delivery_date IS NULL`
  );

  // 6c. Ensure order_items table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_id BIGINT UNSIGNED NOT NULL,
      product_id BIGINT UNSIGNED NULL DEFAULT NULL,
      product_name VARCHAR(160) NOT NULL,
      product_image VARCHAR(500) NOT NULL,
      selected_size VARCHAR(30) NOT NULL,
      quantity INT UNSIGNED NOT NULL,
      unit_price DECIMAL(10, 2) NOT NULL,
      original_unit_price DECIMAL(10, 2) NULL DEFAULT NULL,
      line_total DECIMAL(10, 2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_order_items_order_id (order_id),
      KEY idx_order_items_product_id (product_id),
      CONSTRAINT fk_order_items_order_id
        FOREIGN KEY (order_id) REFERENCES orders (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
      CONSTRAINT fk_order_items_product_id
        FOREIGN KEY (product_id) REFERENCES products (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[migrate] Verified table order_items.');

  // 7. Seed initial sample footwear products only if products table is empty
  const [[{ count: productCount }]] = await pool.query(
    'SELECT COUNT(*) AS count FROM products'
  );
  if (productCount === 0) {
    const sampleProducts = [
      {
        name: 'Solstice CloudLow Sneaker',
        description:
          'Breathable knit upper with sculpted EVA cushioning for effortless everyday street style.',
        category: 'Sneakers',
        price: 3499,
        original_price: 4499,
        image:
          'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
        stock_quantity: 14,
      },
      {
        name: 'Avenue Canvas Low-Top',
        description:
          'Classic vulcanised rubber sole paired with organic cotton canvas in a warm everyday profile.',
        category: 'Sneakers',
        price: 2799,
        original_price: 3299,
        image:
          'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        stock_quantity: 18,
      },
      {
        name: 'Velocity Stride Runner',
        description:
          'Responsive dual-density midsole and engineered mesh built for high-tempo road runs.',
        category: 'Sports Shoes',
        price: 4299,
        original_price: 5499,
        image:
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
        stock_quantity: 10,
      },
      {
        name: 'Pace Track Pro Trainer',
        description:
          'Lightweight stability trainer with high-traction outsole for track sessions and gym workouts.',
        category: 'Sports Shoes',
        price: 3899,
        original_price: null,
        image:
          'https://images.pexels.com/photos/12659352/pexels-photo-12659352.jpeg?auto=compress&cs=tinysrgb&w=1000',
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
        stock_quantity: 9,
      },
      {
        name: 'Mayfair Oxford Dress Shoe',
        description:
          'Hand-burnished full-grain leather Oxford with cushioned leather footbed for formal occasions.',
        category: 'Formal Shoes',
        price: 5499,
        original_price: 6999,
        image:
          'https://images.pexels.com/photos/38638151/pexels-photo-38638151.jpeg?auto=compress&cs=tinysrgb&w=1000',
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        stock_quantity: 8,
      },
      {
        name: 'Sienna Artisan Leather Loafer',
        description:
          'Supple tan leather slip-on loafer with stitched welt detailing for smart-casual polish.',
        category: 'Formal Shoes',
        price: 4799,
        original_price: null,
        image:
          'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
        stock_quantity: 12,
      },
      {
        name: 'Aurum Sculpted Block Heel',
        description:
          'Balanced mid-height block heel with padded insole crafted for evening poise and comfort.',
        category: 'Heels',
        price: 3699,
        original_price: 4599,
        image: 'asset:heels',
        sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
        stock_quantity: 11,
      },
      {
        name: 'Noir Pointed Stiletto',
        description:
          'Sleek pointed-toe silhouette with a refined 85mm heel for celebrations and formal evenings.',
        category: 'Heels',
        price: 4199,
        original_price: 4999,
        image:
          'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7'],
        stock_quantity: 0,
      },
      {
        name: 'Dune Suede Slip-On Mule',
        description:
          'Minimalist soft-suede flat mule with contoured arch support for effortless all-day wear.',
        category: 'Flats',
        price: 2499,
        original_price: 2999,
        image:
          'https://images.unsplash.com/photo-1543954789-fafd22de81a0?auto=format&fit=crop&w=1000&q=80',
        sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
        stock_quantity: 15,
      },
      {
        name: 'Riviera Gold-Ring Sandal',
        description:
          'Tan leather strapped flat sandal finished with brushed gold toe-ring hardware and cushioned sole.',
        category: 'Sandals',
        price: 2199,
        original_price: 2699,
        image: 'asset:flats',
        sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
        stock_quantity: 20,
      },
    ];

    for (const item of sampleProducts) {
      await pool.query(
        `INSERT INTO products
          (name, description, category, price, original_price, image, sizes, stock_quantity, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          item.name,
          item.description,
          item.category,
          item.price,
          item.original_price,
          item.image,
          JSON.stringify(item.sizes),
          item.stock_quantity,
        ]
      );
    }
    console.log(`[migrate] Seeded ${sampleProducts.length} sample footwear products.`);
  } else {
    console.log(`[migrate] Products table already has ${productCount} rows. Skipping seed.`);
  }

  console.log('[migrate] Migration completed successfully.');
}

runMigration()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[migrate] Migration failed:', err.message);
    process.exit(1);
  });
