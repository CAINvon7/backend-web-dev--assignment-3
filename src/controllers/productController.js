const Product = require('../models/Product');

const ALLOWED_SORT_FIELDS = new Set([
  'name',
  'sku',
  'category',
  'price',
  'quantity',
  'reorderLevel',
  'supplier',
  'createdAt',
  'updatedAt',
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * POST /api/products
 */
async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(product);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/products
 */
async function getAllProducts(req, res, next) {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      sortBy,
      sort,
      order,
      sortOrder,
      page = '1',
      limit = '10',
    } = req.query;

    const filter = {};

    if (category) {
      filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i');
    }

    if (search) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { name: regex },
        { sku: regex },
        { category: regex },
        { supplier: regex },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) {
        const parsedMin = Number(minPrice);
        if (Number.isNaN(parsedMin) || parsedMin < 0) {
          return res.status(400).json({ message: 'minPrice must be a non-negative number' });
        }
        filter.price.$gte = parsedMin;
      }
      if (maxPrice !== undefined) {
        const parsedMax = Number(maxPrice);
        if (Number.isNaN(parsedMax) || parsedMax < 0) {
          return res.status(400).json({ message: 'maxPrice must be a non-negative number' });
        }
        filter.price.$lte = parsedMax;
      }
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (parsedPage - 1) * parsedLimit;

    const requestedSortField = sortBy || sort || 'createdAt';
    const sortField = ALLOWED_SORT_FIELDS.has(requestedSortField)
      ? requestedSortField
      : 'createdAt';
    const requestedOrder = (order || sortOrder || 'desc').toLowerCase();
    const sortDirection = requestedOrder === 'asc' ? 1 : -1;

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(parsedLimit),
    ]);

    return res.status(200).json({
      total,
      page: parsedPage,
      totalPages: Math.ceil(total / parsedLimit) || 1,
      count: products.length,
      products,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/products/:id
 */
async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/products/:id
 */
async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/products/:id
 */
async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json({
      message: 'Product deleted',
      id: product._id,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/products/:id/stock
 */
async function adjustStock(req, res, next) {
  try {
    const { change } = req.body;

    if (typeof change !== 'number' || !Number.isInteger(change) || change === 0) {
      return res.status(400).json({
        message: 'change must be a non-zero integer',
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updatedQuantity = product.quantity + change;
    if (updatedQuantity < 0) {
      return res.status(400).json({
        message: 'Insufficient stock: quantity cannot become negative',
      });
    }

    product.quantity = updatedQuantity;
    await product.save();

    return res.status(200).json({
      message: 'Stock updated',
      product,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/products/low-stock
 */
async function getLowStockProducts(req, res, next) {
  try {
    const lowStockItems = await Product.find({
      $expr: { $lte: ['$quantity', '$reorderLevel'] },
    }).sort({ quantity: 1 });

    return res.status(200).json({
      count: lowStockItems.length,
      lowStockItems,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/products/summary
 */
async function getInventorySummary(req, res, next) {
  try {
    const summary = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalStockValue: { $sum: { $multiply: ['$price', '$quantity'] } },
          avgPrice: { $avg: '$price' },
        },
      },
      {
        $sort: { totalStockValue: -1 },
      },
    ]);

    return res.status(200).json({
      categories: summary.length,
      summary,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
  getLowStockProducts,
  getInventorySummary,
};
