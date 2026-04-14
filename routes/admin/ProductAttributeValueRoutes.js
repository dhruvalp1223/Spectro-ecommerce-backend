const express = require('express');
const router = express.Router();
const ProductAttributeValue = require('../../models/ProductAttributeValue')
const validate = require('../../middleware/validationMiddleware')
const ProductAttributeValueController = require('../../controllers/admin/ProductAttributeValueController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addPredefinedProductAttribute',verifyToken,validate(ProductAttributeValue),ProductAttributeValueController.addPredefinedProductAttribute);
router.post('/updatePredefinedProductAttribute',verifyToken,validate(ProductAttributeValue), ProductAttributeValueController.updatePredefinedProductAttribute);
router.get('/getAllPredefinedProductAttribute',verifyToken, ProductAttributeValueController.getAllPredefinedProductAttribute);
router.get('/getPredefinedProductAttributeById/:id',verifyToken, ProductAttributeValueController.getPredefinedProductAttributeById);
router.post('/PredefinedProductAttributeActiveDeActive',verifyToken, ProductAttributeValueController.PredefinedProductAttributeActiveDeActive);

module.exports = router;    