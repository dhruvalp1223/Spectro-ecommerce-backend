const express = require('express');
const router = express.Router();
const Category = require('../../models/Category')
const categoryController = require('../../controllers/admin/categoryController');
const verifyToken = require('../../middleware/authMiddleware'); 
const validate = require('../../middleware/validationMiddleware')
const upload = require("../../config/multer");

router.post('/addCategory',verifyToken,upload.single('categoryImage'),validate(Category), categoryController.addCategory);
router.post('/updateCategory',verifyToken,upload.single('categoryImage'),validate(Category), categoryController.updateCategory);
router.get('/getAllCategories',verifyToken, categoryController.getAllCategories);
router.get('/getCategoryById/:id',verifyToken, categoryController.getCategoryById);
router.post('/CategoryMultiActiveDeActive',verifyToken, categoryController.CategoryMultiActiveDeActive);
// router.get('/getCategoryMenus',verifyToken, categoryController.getCategoryMenus);
router.get('/getActiveCategories',verifyToken, categoryController.getActiveCategories);
router.post('/assignCategoryToProducts',verifyToken, categoryController.assignCategoryToProducts);
router.post('/removeAssignCategoryToProduct',verifyToken, categoryController.removeAssignCategoryToProduct);


router.get('/getAllProductByCategory',verifyToken, categoryController.getAllProductByCategory);

module.exports = router; 