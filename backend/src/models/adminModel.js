import { pool } from '../config/db.js';

export const ALLOWED_ENQUIRY_STATUSES = ['New', 'In Progress', 'Resolved'];

/**
 * Builds a contiguous 30-day series (oldest -> newest) merged with SQL daily counts.
 */
function buildDailySeries(rows, days = 30) {
  const countMap = new Map();
  for (const row of rows) {
    const key =
      row.day instanceof Date
        ? row.day.toISOString().slice(0, 10)
        : String(row.day).slice(0, 10);
    countMap.set(key, Number(row.count) || 0);
  }

  const series = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    series.push({
      date: iso,
      count: countMap.get(iso) || 0,
    });
  }

  return series;
}

/**
 * Fetches real-time KPI statistics, 30-day trends, and recent records from MySQL.
 */
export async function getDashboardStats() {
  const [
    [userCountRows],
    [enquiryStatsRows],
    [statusBreakdownRows],
    [userTrendRows],
    [enquiryTrendRows],
    [recentUsersRows],
    [recentEnquiriesRows],
  ] = await Promise.all([
    pool.query('SELECT COUNT(*) AS totalUsers FROM users'),
    pool.query(`
      SELECT
        COUNT(*) AS totalEnquiries,
        SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS newEnquiries,
        SUM(
          CASE
            WHEN YEAR(created_at) = YEAR(CURDATE())
             AND MONTH(created_at) = MONTH(CURDATE())
            THEN 1 ELSE 0
          END
        ) AS enquiriesThisMonth
      FROM enquiries
    `),
    pool.query(`
      SELECT status, COUNT(*) AS count
      FROM enquiries
      GROUP BY status
    `),
    pool.query(`
      SELECT DATE(created_at) AS day, COUNT(*) AS count
      FROM users
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `),
    pool.query(`
      SELECT DATE(created_at) AS day, COUNT(*) AS count
      FROM enquiries
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `),
    pool.query(`
      SELECT id, full_name, email, phone, role, created_at
      FROM users
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `),
    pool.query(`
      SELECT id, user_id, full_name, email, phone, subject, status, created_at
      FROM enquiries
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `),
  ]);

  const statusCounts = {
    New: 0,
    'In Progress': 0,
    Resolved: 0,
  };
  for (const row of statusBreakdownRows) {
    if (row.status in statusCounts) {
      statusCounts[row.status] = Number(row.count) || 0;
    }
  }

  return {
    kpis: {
      totalUsers: Number(userCountRows[0]?.totalUsers || 0),
      totalEnquiries: Number(enquiryStatsRows[0]?.totalEnquiries || 0),
      newEnquiries: Number(enquiryStatsRows[0]?.newEnquiries || 0),
      enquiriesThisMonth: Number(enquiryStatsRows[0]?.enquiriesThisMonth || 0),
    },
    statusCounts,
    trends: {
      users: buildDailySeries(userTrendRows, 30),
      enquiries: buildDailySeries(enquiryTrendRows, 30),
    },
    recentUsers: recentUsersRows,
    recentEnquiries: recentEnquiriesRows,
  };
}

/**
 * Lists users with search, registration date filtering, sorting, and pagination.
 */
export async function listUsers({
  search = '',
  dateFilter = 'all',
  sort = 'newest',
  page = 1,
  limit = 10,
}) {
  const conditions = [];
  const params = [];

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    conditions.push('(full_name LIKE ? OR email LIKE ?)');
    const likePattern = `%${trimmedSearch}%`;
    params.push(likePattern, likePattern);
  }

  switch (dateFilter) {
    case 'today':
      conditions.push('DATE(created_at) = CURDATE()');
      break;
    case '7d':
      conditions.push('created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
      break;
    case '30d':
      conditions.push('created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
      break;
    case 'this_month':
      conditions.push(
        'YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())'
      );
      break;
    default:
      break;
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderClause =
    sort === 'oldest'
      ? 'ORDER BY created_at ASC, id ASC'
      : 'ORDER BY created_at DESC, id DESC';

  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM users ${whereClause}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT id, full_name, email, phone, role, created_at
     FROM users
     ${whereClause}
     ${orderClause}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return {
    users: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

/**
 * Fetches a single user by ID (without password_hash) plus their enquiry count.
 */
export async function getAdminUserById(id) {
  const [rows] = await pool.execute(
    `SELECT
       u.id,
       u.full_name,
       u.email,
       u.phone,
       u.role,
       u.created_at,
       (SELECT COUNT(*) FROM enquiries e WHERE e.user_id = u.id) AS enquiry_count
     FROM users u
     WHERE u.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Lists enquiries with search, status filtering, sorting, and pagination.
 */
export async function listEnquiries({
  search = '',
  status = 'All',
  sort = 'newest',
  page = 1,
  limit = 10,
}) {
  const conditions = [];
  const params = [];

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    conditions.push(
      '(full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR subject LIKE ?)'
    );
    const likePattern = `%${trimmedSearch}%`;
    params.push(likePattern, likePattern, likePattern, likePattern);
  }

  if (status && status !== 'All' && ALLOWED_ENQUIRY_STATUSES.includes(status)) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderClause =
    sort === 'oldest'
      ? 'ORDER BY created_at ASC, id ASC'
      : 'ORDER BY created_at DESC, id DESC';

  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRows], [statusRows]] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) AS total FROM enquiries ${whereClause}`,
      params
    ),
    pool.query(`SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status`),
  ]);

  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT id, user_id, full_name, email, phone, subject, message, status, created_at
     FROM enquiries
     ${whereClause}
     ${orderClause}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const statusCounts = {
    All: 0,
    New: 0,
    'In Progress': 0,
    Resolved: 0,
  };
  for (const row of statusRows) {
    const count = Number(row.count) || 0;
    statusCounts.All += count;
    if (row.status in statusCounts) {
      statusCounts[row.status] = count;
    }
  }

  return {
    enquiries: rows,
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
 * Fetches a single enquiry by ID.
 */
export async function getAdminEnquiryById(id) {
  const [rows] = await pool.execute(
    `SELECT id, user_id, full_name, email, phone, subject, message, status, created_at
     FROM enquiries
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Updates an enquiry's status in MySQL and records an audit log entry.
 */
export async function updateEnquiryStatus({ id, status, adminId }) {
  const existing = await getAdminEnquiryById(id);
  if (!existing) {
    return null;
  }

  await pool.execute('UPDATE enquiries SET status = ? WHERE id = ?', [
    status,
    id,
  ]);

  if (existing.status !== status) {
    await pool.execute(
      `INSERT INTO admin_audit_logs (admin_id, action, target_type, target_id, details)
       VALUES (?, ?, ?, ?, ?)`,
      [
        adminId,
        'UPDATE_ENQUIRY_STATUS',
        'enquiry',
        id,
        JSON.stringify({
          previousStatus: existing.status,
          newStatus: status,
        }),
      ]
    );
  }

  return getAdminEnquiryById(id);
}
