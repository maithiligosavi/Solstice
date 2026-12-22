import {
  getAdminEnquiryById,
  getAdminUserById,
  getDashboardStats,
  listEnquiries,
  listUsers,
  updateEnquiryStatus,
} from '../models/adminModel.js';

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
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    const result = await listUsers({
      search: String(search),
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
