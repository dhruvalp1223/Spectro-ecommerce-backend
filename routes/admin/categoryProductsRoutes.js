const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validationMiddleware')
const CategoryProducts = require('../../models/CategoryProducts')

const categoryProductsController = require('../../controllers/admin/categoryProductsController');

//Relatedproduct
router.post('/addCategoryProduct', verifyToken, validate(CategoryProducts), categoryProductsController.addCategoryProduct);
router.post('/updateCategoryProduct', verifyToken, validate(CategoryProducts), categoryProductsController.updateCategoryProduct);
router.get('/getAllCategoryProducts', verifyToken, categoryProductsController.getAllCategoryProducts);
router.post('/categoryProductActiveDeActive', verifyToken, categoryProductsController.CategoryProductActiveDeActive);


module.exports = router;