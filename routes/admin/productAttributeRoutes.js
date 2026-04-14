const express = require('express');
const router = express.Router();
const ProductAttribute = require('../../models/ProductAttribute')
const validate = require('../../middleware/validationMiddleware')
const productAttributeController = require('../../controllers/admin/productAttributeController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addProductAttribute',verifyToken,validate(ProductAttribute),productAttributeController.addProductAttribute);
router.post('/updateProductAttribute',verifyToken,validate(ProductAttribute), productAttributeController.updateProductAttribute);
router.get('/getAllProductAttribute',verifyToken, productAttributeController.getAllProductAttribute);
router.get('/getActiveProductAttribute',verifyToken, productAttributeController.getActiveProductAttribute);
router.get('/getProductAttributeById/:id',verifyToken, productAttributeController.getProductAttributeById);
router.post('/ProductAttributeMultiActiveDeActive',verifyToken, productAttributeController.ProductAttributeMultiActiveDeActive);

module.exports = router;    