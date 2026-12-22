import {
  createOrderFromCart,
  getUserOrderById,
  listUserOrders,
} from '../models/orderModel.js';

export async function placeOrder(req, res, next) {
  try {
    const {
      shippingAddress,
      phone,
      deliveryNotes,
      paymentMethod = 'Cash on Delivery',
    } = req.body;

    const order = await createOrderFromCart({
      userId: req.user.id,
      customerName: req.user.full_name,
      customerEmail: req.user.email,
      customerPhone: phone ? String(phone).trim() : req.user.phone,
      shippingAddress: String(shippingAddress).trim(),
      deliveryNotes:
        typeof deliveryNotes === 'string' && deliveryNotes.trim()
          ? deliveryNotes.trim()
          : null,
      paymentMethod,
    });

    return res.status(201).json({
      success: true,
      message: `Order ${order.order_number} placed successfully.`,
      order,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const { page = '1', limit = '10' } = req.query;
    const result = await listUserOrders(req.user.id, {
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

export async function getMyOrderById(req, res, next) {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid numeric order ID is required.',
      });
    }

    const order = await getUserOrderById(orderId, req.user.id);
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
