const express = require('express');
const router = express.Router();
const categoryController = require('../../controllers/frontend/categoryController');
const verifyToken = require('../../middleware/frontendAuthMiddleware'); 

//getFeaturedProductData
router.get('/getProductsByCategory',categoryController.getProductsByCategory);

//getsubCategoriesData
router.get('/getSubCategoriesByParentCategoryId', categoryController.getSubCategoriesByParentCategoryId);


module.exports = router;