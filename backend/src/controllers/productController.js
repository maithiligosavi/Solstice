import { findProductById, listProducts } from '../models/productModel.js';

export async function getProducts(req, res, next) {
  try {
    const { category, search, sort } = req.query;
    const products = await listProducts({
      category: typeof category === 'string' ? category : undefined,
      search: typeof search === 'string' ? search : undefined,
      sort: typeof sort === 'string' ? sort : undefined,
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await findProductById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (err) {
    return next(err);
  }
}
