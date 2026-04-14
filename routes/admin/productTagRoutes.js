const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validationMiddleware')
const ProductTag = require('../../models/ProductTag')

const productTagController = require('../../controllers/admin/productTagController');

//ProductTag
router.post('/updateProductTag', verifyToken, validate(ProductTag), productTagController.updateProductTag);
router.get('/getAllProductTag', verifyToken, productTagController.getAllProductTag);
router.get('/getActiveProductTag', verifyToken, productTagController.getActiveProductTags);
router.get('/getProductTagById/:id', verifyToken, productTagController.getProductTagById);
router.post('/ProductTagMultiActiveDeActive', verifyToken, productTagController.ProductTagMultiActiveDeActive);


module.exports = router;