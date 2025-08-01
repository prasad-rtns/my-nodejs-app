// controllers/productController.js
const productService = require('../services/productService');
const logger = require('../utils/logger');
const { validateProduct, validateProductUpdate } = require('../models/productModel');
const fs = require('fs').promises; // For deleting files on error
const path = require('path');

const UPLOADS_PRODUCTS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'products');

const createProduct = async (req, res, next) => {
  try {
    // req.body contains text fields, req.files contains array of files
    const { error } = validateProduct(req.body);
    if (error) {
      // If validation fails, delete any uploaded files
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await fs.unlink(file.path);
          logger.warn(`Uploaded file ${file.path} deleted due to validation error.`);
        }
      }
      return res.status(400).json({ message: error.details[0].message });
    }

    const newProduct = await productService.createProduct(req.body, req.files);
    res.status(201).json({ message: 'Product created successfully', product: newProduct });
  } catch (error) {
    // If an error occurs after file upload but before DB insertion, delete the files
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          await fs.unlink(file.path);
          logger.error(`Uploaded file ${file.path} deleted due to server error.`);
        } catch (fileErr) {
          logger.error(`Failed to delete uploaded file ${file.path} after error:`, fileErr.message);
        }
      }
    }
    // Check for unique constraint violation (e.g., duplicate product name)
    if (error.statusCode === 409) {
      return res.status(409).json({ message: error.message });
    }
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    if (isNaN(productId)) {
      return res.status(400).json({ message: 'Invalid Product ID' });
    }
    const product = await productService.getProductById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    if (isNaN(productId)) {
      return res.status(400).json({ message: 'Invalid Product ID' });
    }

    // Prepare data for validation: combine text fields and potentially image IDs to delete
    const updateData = { ...req.body };
    const filesToDelete = req.body.deleteImageIds ? JSON.parse(req.body.deleteImageIds) : []; // Expect array of IDs

    // Validate product data (excluding files which are handled by multer)
    const { error } = validateProductUpdate(updateData);
    if (error) {
      // If validation fails, delete any newly uploaded files
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await fs.unlink(file.path);
          logger.warn(`Uploaded file ${file.path} deleted due to validation error during update.`);
        }
      }
      return res.status(400).json({ message: error.details[0].message });
    }

    // Ensure at least one field is being updated or files are being managed
    if (Object.keys(updateData).length === 0 && (!req.files || req.files.length === 0) && filesToDelete.length === 0) {
      return res.status(400).json({ message: 'Request body, new files, or files to delete cannot be empty for update.' });
    }

    const success = await productService.updateProduct(productId, updateData, req.files, filesToDelete);
    if (!success) {
      return res.status(404).json({ message: 'Product not found or no changes applied' });
    }
    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    // If an error occurred after file upload but before DB update, delete new files
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          await fs.unlink(file.path);
          logger.error(`Uploaded file ${file.path} deleted due to server error during update:`, file.message);
        } catch (fileErr) {
          logger.error(`Failed to delete uploaded file ${file.path} after update error:`, fileErr.message);
        }
      }
    }
    // Check for unique constraint violation (e.g., duplicate product name)
    if (error.statusCode === 409) {
      return res.status(409).json({ message: error.message });
    }
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    if (isNaN(productId)) {
      return res.status(400).json({ message: 'Invalid Product ID' });
    }
    const success = await productService.deleteProduct(productId);
    if (!success) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  deleteProduct
};