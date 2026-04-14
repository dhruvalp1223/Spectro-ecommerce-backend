const express = require('express');
const router = express.Router();
const productTagController = require('../../controllers/frontend/productTagController');

//getAllManufacturerData
router.get('/getProductTagsData',productTagController.getProductTagsData);

//getAllProductsByManufacturerId
router.get('/getProductsByProductTagId', productTagController.getProductsByProductTagId);


module.exports = router;