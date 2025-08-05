// routes/productRoutes.js
const express = require('express');
const productController = require('../controllers/productController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');
const { uploadProducts } = require('../utils/upload'); // Import uploadProducts

const router = express.Router();

router.use(requestLogger);
router.use(profiler);
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 * name: Products
 * description: API for managing products
 */

/**
 * @swagger
 * /products:
 * post:
 * summary: Create a new product with multiple image uploads
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * requestBody:
 * required: true
 * content:
 * multipart/form-data:
 * schema:
 * type: object
 * required:
 * - name
 * - price
 * - stock
 * properties:
 * name: { type: 'string', example: 'New Gaming Keyboard' }
 * description: { type: 'string', example: 'Mechanical keyboard with RGB lighting.' }
 * price: { type: 'number', format: 'float', example: 120.50 }
 * stock: { type: 'integer', example: 150 }
 * category: { type: 'string', example: 'Gaming' }
 * productImages:
 * type: array
 * items:
 * type: string
 * format: binary
 * description: Array of image files for the product (max 10MB per file)
 * responses:
 * 201:
 * description: Product created successfully
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * message: { type: 'string', example: 'Product created successfully' }
 * product:
 * $ref: '#/components/schemas/Product'
 * 400:
 * description: Bad request (validation error or file upload error)
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 409:
 * description: Product with this name already exists
 * 500:
 * description: Internal server error
 * get:
 * summary: Get all products
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * responses:
 * 200:
 * description: A list of products
 * content:
 * application/json:
 * schema:
 * type: array
 * items:
 * $ref: '#/components/schemas/Product'
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 500:
 * description: Internal server error
 * /products/{id}:
 * get:
 * summary: Get a product by ID
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the product to retrieve
 * responses:
 * 200:
 * description: Product data
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/Product'
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Product not found
 * 500:
 * description: Internal server error
 * put:
 * summary: Update a product by ID with optional new images and image deletions
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the product to update
 * requestBody:
 * required: true
 * content:
 * multipart/form-data:
 * schema:
 * type: object
 * properties:
 * name: { type: 'string', example: 'Updated Gaming Keyboard' }
 * description: { type: 'string', example: 'Updated description.' }
 * price: { type: 'number', format: 'float', example: 115.00 }
 * stock: { type: 'integer', example: 140 }
 * category: { type: 'string', example: 'Gaming Accessories' }
 * productImages:
 * type: array
 * items:
 * type: string
 * format: binary
 * description: Array of *new* image files to add to the product.
 * deleteImageIds:
 * type: string
 * example: "[1, 2]"
 * description: JSON stringified array of `ImageId`s to delete from the product.
 * responses:
 * 200:
 * description: Product updated successfully
 * 400:
 * description: Bad request (validation error or file upload error)
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Product not found
 * 409:
 * description: Product with this name already exists
 * 500:
 * description: Internal server error
 * delete:
 * summary: Delete a product by ID
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the product to delete
 * responses:
 * 200:
 * description: Product deleted successfully
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Product not found
 * 500:
 * description: Internal server error
 */
router.post('/', authorizeRoles(['admin']), uploadProducts.array('productImages', 10), productController.createProduct); // Max 10 images
router.get('/', authorizeRoles(['user']), productController.getAllProducts);
router.get('/:id', authorizeRoles(['user']), productController.getProductById);
router.put('/:id', authorizeRoles(['admin']), uploadProducts.array('productImages', 10), productController.updateProduct);
router.delete('/:id', authorizeRoles(['admin']), productController.deleteProduct);

module.exports = router;