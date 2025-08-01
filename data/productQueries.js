// data/productQueries.js
const { Product, ProductImage } = require('./sequelize'); // Import ProductImage model
const logger = require('../utils/logger');
const { UniqueConstraintError } = require('sequelize');
const fs = require('fs').promises; // For deleting files
const path = require('path');

const UPLOADS_PRODUCTS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'products');

const createProduct = async (productData, files = []) => {
  try {
    const product = await Product.create(productData); // Create product first

    if (files && files.length > 0) {
      const imagesToCreate = files.map(file => ({
        ProductId: product.ProductId,
        ImageUrl: path.join('uploads', 'products', file.filename), // Relative path
        IsPrimary: false // Default, can be set by client or logic
      }));
      // Set the first image as primary by default
      if (imagesToCreate.length > 0) {
        imagesToCreate[0].IsPrimary = true;
      }
      await ProductImage.bulkCreate(imagesToCreate); // Create multiple images
    }

    // Fetch the product again with images to return a complete object
    const createdProductWithImages = await Product.findByPk(product.ProductId, {
      include: [{ model: ProductImage, as: 'images', attributes: ['ImageId', 'ImageUrl', 'IsPrimary'] }]
    });
    return createdProductWithImages.toJSON();
  } catch (err) {
    // If product creation fails due to unique constraint, it will be caught here
    if (err instanceof UniqueConstraintError) {
      const customError = new Error('Product with this name already exists.');
      customError.statusCode = 409;
      throw customError;
    }
    logger.error('Error creating product with Sequelize:', err.message);
    // If product creation fails after files are uploaded, delete the uploaded files
    if (files && files.length > 0) {
      for (const file of files) {
        try {
          await fs.unlink(file.path);
          logger.warn(`Uploaded file ${file.path} deleted due to product creation error.`);
        } catch (fileErr) {
          logger.error(`Failed to delete uploaded file ${file.path} after error:`, fileErr.message);
        }
      }
    }
    throw err;
  }
};

const getProductById = async (productId) => {
  try {
    const product = await Product.findByPk(productId, {
      include: [{ model: ProductImage, as: 'images', attributes: ['ImageId', 'ImageUrl', 'IsPrimary'] }]
    });
    return product ? product.toJSON() : null;
  } catch (err) {
    logger.error('Error getting product by ID with Sequelize:', err.message);
    throw err;
  }
};

const getAllProducts = async () => {
  try {
    const products = await Product.findAll({
      include: [{ model: ProductImage, as: 'images', attributes: ['ImageId', 'ImageUrl', 'IsPrimary'] }]
    });
    return products.map(product => product.toJSON());
  } catch (err) {
    logger.error('Error getting all products with Sequelize:', err.message);
    throw err;
  }
};

const updateProduct = async (productId, productData, newFiles = [], filesToDelete = []) => {
  try {
    const product = await Product.findByPk(productId);
    if (!product) {
      return false; // Product not found
    }

    // Update product main details
    const [rowsAffected] = await Product.update(productData, {
      where: { ProductId: productId }
    });

    // Handle new image uploads
    if (newFiles && newFiles.length > 0) {
      const imagesToCreate = newFiles.map(file => ({
        ProductId: productId,
        ImageUrl: path.join('uploads', 'products', file.filename),
        IsPrimary: false
      }));
      await ProductImage.bulkCreate(imagesToCreate);
    }

    // Handle image deletions
    if (filesToDelete && filesToDelete.length > 0) {
      // Fetch image records to get their file paths before deleting from DB
      const imagesToDeleteRecords = await ProductImage.findAll({
        where: { ImageId: filesToDelete, ProductId: productId }
      });

      await ProductImage.destroy({
        where: { ImageId: filesToDelete, ProductId: productId }
      });

      // Delete physical files
      for (const imgRecord of imagesToDeleteRecords) {
        try {
          const absolutePath = path.join(UPLOADS_PRODUCTS_DIR, path.basename(imgRecord.ImageUrl));
          await fs.unlink(absolutePath);
          logger.info(`Deleted product image file: ${absolutePath}`);
        } catch (fileErr) {
          logger.warn(`Could not delete product image file ${imgRecord.ImageUrl}:`, fileErr.message);
        }
      }
    }

    return rowsAffected > 0 || (newFiles && newFiles.length > 0) || (filesToDelete && filesToDelete.length > 0);

  } catch (err) {
    if (err instanceof UniqueConstraintError) {
      const customError = new Error('Product with this name already exists.');
      customError.statusCode = 409;
      throw customError;
    }
    logger.error('Error updating product with Sequelize:', err.message);
    // If update fails after new files are uploaded, delete them
    if (newFiles && newFiles.length > 0) {
      for (const file of newFiles) {
        try {
          await fs.unlink(file.path);
          logger.warn(`Uploaded file ${file.path} deleted due to product update error.`);
        } catch (fileErr) {
          logger.error(`Failed to delete uploaded file ${file.path} after error:`, fileErr.message);
        }
      }
    }
    throw err;
  }
};

const deleteProduct = async (productId) => {
  try {
    // Fetch all images associated with the product before deleting the product
    const productImages = await ProductImage.findAll({
      where: { ProductId: productId }
    });

    const rowsDeleted = await Product.destroy({
      where: { ProductId: productId }
    });

    if (rowsDeleted > 0) {
      // Due to ON DELETE CASCADE, ProductImages will be deleted automatically.
      // Now, delete the physical files.
      for (const img of productImages) {
        try {
          const absolutePath = path.join(UPLOADS_PRODUCTS_DIR, path.basename(img.ImageUrl));
          await fs.unlink(absolutePath);
          logger.info(`Deleted product image file: ${absolutePath}`);
        } catch (fileErr) {
          logger.warn(`Could not delete product image file ${img.ImageUrl}:`, fileErr.message);
        }
      }
    }
    return rowsDeleted > 0;
  } catch (err) {
    logger.error('Error deleting product with Sequelize:', err.message);
    throw err;
  }
};

module.exports = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  deleteProduct
};