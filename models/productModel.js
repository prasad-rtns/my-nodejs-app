// models/productModel.js
const Joi = require('joi');

const productSchema = Joi.object({
  name: Joi.string().min(3).max(255).required(),
  description: Joi.string().max(65535).allow(null, ''),
  price: Joi.number().precision(2).positive().required(),
  stock: Joi.number().integer().min(0).default(0),
  category: Joi.string().max(100).allow(null, ''),
  // ImageUrl is removed from here as it's handled by a separate model/upload
  // images: Joi.array().items(Joi.string().uri()).optional() // This would be for existing URLs, not new uploads
});

const validateProduct = (data) => {
  return productSchema.validate(data);
};

const validateProductUpdate = (data) => {
  return productSchema.min(1).validate(data);
};

// New Joi schema for product image updates (if you want to manage images separately)
const productImageSchema = Joi.object({
  imageUrl: Joi.string().uri().max(255).required(),
  isPrimary: Joi.boolean().default(false)
});

module.exports = {
  validateProduct,
  validateProductUpdate,
  productImageSchema // Export if you need to validate image objects
};