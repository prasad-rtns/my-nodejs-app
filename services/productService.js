// services/productService.js
const productQueries = require('../data/productQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createProduct = async (productData, files) => { // Pass files to queries
  const newProduct = await productQueries.createProduct(productData, files);
  await cache.deleteCache('allProducts');
  return newProduct;
};

const getProductById = async (productId) => {
  const cacheKey = `product:${productId}`;
  let product = await cache.getCache(cacheKey);

  if (product) {
    logger.info(`Product ${productId} found in cache.`);
    return product;
  }

  product = await productQueries.getProductById(productId);
  if (product) {
    await cache.setCache(cacheKey, product, CACHE_TTL);
  }
  return product;
};

const getAllProducts = async () => {
  const cacheKey = 'allProducts';
  let products = await cache.getCache(cacheKey);

  if (products) {
    logger.info('All products found in cache.');
    return products;
  }

  products = await productQueries.getAllProducts();
  if (products && products.length > 0) {
    await cache.setCache(cacheKey, products, CACHE_TTL);
  }
  return products;
};

const updateProduct = async (productId, productData, newFiles, filesToDelete) => { // Pass files
  const success = await productQueries.updateProduct(productId, productData, newFiles, filesToDelete);
  if (success) {
    await cache.deleteCache(`product:${productId}`);
    await cache.deleteCache('allProducts');
  }
  return success;
};

const deleteProduct = async (productId) => {
  const success = await productQueries.deleteProduct(productId);
  if (success) {
    await cache.deleteCache(`product:${productId}`);
    await cache.deleteCache('allProducts');
  }
  return success;
};

module.exports = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  deleteProduct
};