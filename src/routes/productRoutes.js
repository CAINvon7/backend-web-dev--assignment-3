const express = require('express');
const validateObjectId = require('../middleware/validateObjectId');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
  getLowStockProducts,
  getInventorySummary,
} = require('../controllers/productController');

const router = express.Router();

// Reporting routes must be registered before /:id
router.get('/low-stock', getLowStockProducts);
router.get('/summary', getInventorySummary);

router.post('/', createProduct);
router.get('/', getAllProducts);
router.get('/:id', validateObjectId, getProductById);
router.put('/:id', validateObjectId, updateProduct);
router.delete('/:id', validateObjectId, deleteProduct);
router.patch('/:id/stock', validateObjectId, adjustStock);

module.exports = router;
