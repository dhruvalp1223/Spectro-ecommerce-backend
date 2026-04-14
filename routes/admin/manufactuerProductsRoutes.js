const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validationMiddleware')
const ManufacturerProducts = require('../../models/ManufacturerProducts')

const manufacturerProductsController = require('../../controllers/admin/manufacturerProductsController');

//Relatedproduct
router.post('/addManufacturerProducts', verifyToken, validate(ManufacturerProducts), manufacturerProductsController.addManufacturerProduct);
router.post('/updateManufacturerProduct', verifyToken, validate(ManufacturerProducts), manufacturerProductsController.updateManufacturerProduct);
router.get('/getAllManufacturerProducts', verifyToken, manufacturerProductsController.getAllManufacturerProducts);
router.post('/manufacturerProductActiveDeActive', verifyToken, manufacturerProductsController.ManufacturerProductActiveDeActive);


module.exports = router;