import { Router } from 'express';
import { getProductById, getProducts } from '../controllers/productController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', getProducts);
router.get('/:id', getProductById);

export default router;
