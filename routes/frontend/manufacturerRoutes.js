const express = require('express');
const router = express.Router();
const manufacturerDataController = require('../../controllers/frontend/manufacturerDataController');

//getAllManufacturerData
router.get('/getAllManufacturerData',manufacturerDataController.getAllManufacturerData);

//getAllProductsByManufacturerId
router.get('/getAllProductsByManufacturerId', manufacturerDataController.getAllProductsByManufacturerId);


module.exports = router;