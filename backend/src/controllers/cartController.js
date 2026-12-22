import {
  clearUserCart,
  deleteCartItemById,
  findCartItemForUser,
  findExistingCartItem,
  getOrCreateCartId,
  getUserCart,
  insertCartItem,
  updateCartItemQuantityById,
} from '../models/cartModel.js';
import { findProductById } from '../models/productModel.js';

export async function getCart(req, res, next) {
  try {
    const cart = await getUserCart(req.user.id);
    return res.status(200).json({
      success: true,
      ...cart,
    });
  } catch (err) {
    return next(err);
  }
}

export async function addCartItem(req, res, next) {
  try {
    const productId = Number(req.body.productId);
    const quantity = req.body.quantity !== undefined ? Number(req.body.quantity) : 1;
    const selectedSize =
      typeof req.body.selectedSize === 'string'
        ? req.body.selectedSize.trim()
        : '';

    const product = await findProductById(productId);
    if (!product || !product.is_active) {
      return res.status(404).json({
        success: false,
        message: 'This product is no longer available.',
      });
    }

    if (product.stock_quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: `${product.name} is currently out of stock.`,
      });
    }

    if (product.sizes.length > 0) {
      if (!selectedSize) {
        return res.status(400).json({
          success: false,
          message: 'Please select a footwear size before adding to cart.',
        });
      }
      if (!product.sizes.includes(selectedSize)) {
        return res.status(400).json({
          success: false,
          message: `Selected size "${selectedSize}" is not available for ${product.name}.`,
        });
      }
    }

    const sizeToStore = selectedSize || 'Standard';
    const cartId = await getOrCreateCartId(req.user.id);
    const existing = await findExistingCartItem(cartId, product.id, sizeToStore);

    if (existing) {
      const nextQuantity = existing.quantity + quantity;
      if (nextQuantity > product.stock_quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock_quantity} pair${product.stock_quantity === 1 ? '' : 's'} of ${product.name} available in stock (you already have ${existing.quantity} in this size).`,
        });
      }
      await updateCartItemQuantityById(existing.id, nextQuantity);
    } else {
      if (quantity > product.stock_quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock_quantity} pair${product.stock_quantity === 1 ? '' : 's'} of ${product.name} available in stock.`,
        });
      }
      await insertCartItem({
        cartId,
        productId: product.id,
        selectedSize: sizeToStore,
        quantity,
      });
    }

    const cart = await getUserCart(req.user.id);
    return res.status(200).json({
      success: true,
      message: `${product.name} (${sizeToStore}) added to your cart.`,
      ...cart,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID.',
      });
    }

    const quantity = Number(req.body.quantity);
    const item = await findCartItemForUser(itemId, req.user.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.',
      });
    }

    if (!item.is_active || item.stock_quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: `${item.name} is currently out of stock.`,
      });
    }

    if (quantity > item.stock_quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${item.stock_quantity} pair${item.stock_quantity === 1 ? '' : 's'} of ${item.name} available in stock.`,
      });
    }

    await updateCartItemQuantityById(item.id, quantity);
    const cart = await getUserCart(req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated.',
      ...cart,
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID.',
      });
    }

    const item = await findCartItemForUser(itemId, req.user.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.',
      });
    }

    await deleteCartItemById(item.id);
    const cart = await getUserCart(req.user.id);

    return res.status(200).json({
      success: true,
      message: `${item.name} removed from your cart.`,
      ...cart,
    });
  } catch (err) {
    return next(err);
  }
}

export async function clearCart(req, res, next) {
  try {
    await clearUserCart(req.user.id);
    const cart = await getUserCart(req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Your shopping cart has been cleared.',
      ...cart,
    });
  } catch (err) {
    return next(err);
  }
}
