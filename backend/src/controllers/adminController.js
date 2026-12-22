import bcrypt from 'bcrypt';
import {
  createAdminUser,
  getAdminEnquiryById,
  getAdminUserById,
  getDashboardStats,
  listEnquiries,
  listUsers,
  updateAdminUser,
  updateAdminUserStatus,
  updateEnquiryStatus,
} from '../models/adminModel.js';
import {
  getAdminOrderById,
  listAdminOrders,
  updateAdminOrderStatus,
} from '../models/orderModel.js';
import { findUserByEmail } from '../models/userModel.js';

const BCRYPT_SALT_ROUNDS = 12;

export async function fetchDashboardStats(_req, res, next) {
  try {
    const stats = await getDashboardStats();
    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchUsers(req, res, next) {
  try {
    const {
      search = '',
      dateFilter = 'all',
      role = 'all',
      status = 'all',
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    const result = await listUsers({
      search: String(search),
      dateFilter: String(dateFilter),
      role: String(role),
      status: String(status),
      sort: String(sort),
      page: Number(page),
      limit: Number(limit),
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchUserById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const user = await getAdminUserById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

export async function postUser(req, res, next) {
  try {
    const { fullName, email, phone, password, role, isActive = true } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address is already registered.',
        errors: { email: 'Email address is already in use.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await createAdminUser({
      fullName,
      email,
      phone,
      role,
      passwordHash,
      isActive: Boolean(isActive),
      adminId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: `User "${user.full_name}" created with role "${user.role}".`,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { fullName, email, phone, role, password, isActive } = req.body;

    if (id === req.user.id) {
      if (role !== 'admin') {
        return res.status(400).json({
          success: false,
          message: 'You cannot remove your own administrator role.',
          errors: { role: 'Cannot demote your own active admin account.' },
        });
      }
      if (isActive === false) {
        return res.status(400).json({
          success: false,
          message: 'You cannot deactivate your own account.',
        });
      }
    }

    const existingByEmail = await findUserByEmail(email);
    if (existingByEmail && existingByEmail.id !== id) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address is already registered.',
        errors: { email: 'Email address is already in use.' },
      });
    }

    const passwordHash =
      typeof password === 'string' && password.length > 0
        ? await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)
        : undefined;

    const updated = await updateAdminUser({
      id,
      fullName,
      email,
      phone,
      role,
      passwordHash,
      isActive,
      adminId: req.user.id,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `User "${updated.full_name}" updated successfully.`,
      user: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchUserStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const isActive = Boolean(req.body.isActive);

    if (id === req.user.id && !isActive) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account.',
      });
    }

    const updated = await updateAdminUserStatus({
      id,
      isActive,
      adminId: req.user.id,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Account for "${updated.full_name}" ${
        updated.is_active ? 'activated' : 'deactivated'
      }.`,
      user: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchEnquiries(req, res, next) {
  try {
    const {
      search = '',
      status = 'All',
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    const result = await listEnquiries({
      search: String(search),
      status: String(status),
      sort: String(sort),
      page: Number(page),
      limit: Number(limit),
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchEnquiryById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const enquiry = await getAdminEnquiryById(id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchEnquiryStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    const updated = await updateEnquiryStatus({
      id,
      status,
      adminId: req.user.id,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Enquiry #${id} status updated to "${status}".`,
      enquiry: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchOrders(req, res, next) {
  try {
    const {
      search = '',
      orderStatus = 'all',
      paymentStatus = 'all',
      dateFilter = 'all',
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    const result = await listAdminOrders({
      search: String(search),
      orderStatus: String(orderStatus),
      paymentStatus: String(paymentStatus),
      dateFilter: String(dateFilter),
      sort: String(sort),
      page: Number(page),
      limit: Number(limit),
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function fetchOrderById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const order = await getAdminOrderById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchOrderStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { orderStatus } = req.body;

    const result = await updateAdminOrderStatus({
      id,
      orderStatus,
      adminId: req.user.id,
    });

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Order ${result.order.order_number} status updated to "${orderStatus}".`,
      order: result.order,
    });
  } catch (err) {
    return next(err);
  }
}
