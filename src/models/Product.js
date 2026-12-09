const mongoose = require('mongoose');

const nonEmptyString = (fieldLabel) => ({
  type: String,
  required: [true, `${fieldLabel} is required`],
  trim: true,
  validate: {
    validator: (value) => typeof value === 'string' && value.trim().length > 0,
    message: `${fieldLabel} must be a non-empty string`,
  },
});

const nonNegativeInteger = (fieldLabel) => ({
  type: Number,
  required: [true, `${fieldLabel} is required`],
  min: [0, `${fieldLabel} cannot be negative`],
  validate: {
    validator: Number.isInteger,
    message: `${fieldLabel} must be an integer`,
  },
});

const productSchema = new mongoose.Schema(
  {
    name: nonEmptyString('Product name'),
    sku: {
      ...nonEmptyString('SKU'),
      unique: true,
    },
    category: nonEmptyString('Category'),
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    quantity: nonNegativeInteger('Quantity'),
    reorderLevel: nonNegativeInteger('Reorder level'),
    supplier: nonEmptyString('Supplier'),
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('stockValue').get(function () {
  return this.price * this.quantity;
});

module.exports = mongoose.model('Product', productSchema);
