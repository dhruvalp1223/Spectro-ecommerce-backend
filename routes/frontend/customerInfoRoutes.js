const express = require('express');
const router = express.Router();
const customerInfoController = require('../../controllers/frontend/customerInfoController');
const verifyToken = require('../../middleware/frontendAuthMiddleware'); 

//Add Customer Address
router.post('/addAddress',verifyToken,customerInfoController.addAddress);

//Get Address By Id
router.get('/getAddressById/:id',verifyToken, customerInfoController.getAddressById);

//Get All Customer Address
router.get('/getAllAddress', verifyToken,customerInfoController.getAllAddress);

//Update Address
router.post('/updateAddress', verifyToken,customerInfoController.updateAddress);

//Get CustomerInfo By Id
router.get('/getCustomerInfoById/:id',verifyToken, customerInfoController.getCustomerInfoById);

//Update CustomerInfo
router.post('/updateCustomerInfo',verifyToken, customerInfoController.updateCustomerInfo);

//Update Password
router.post('/updatePassword', verifyToken,customerInfoController.updatePassword);

//getActiveCountries
router.get('/getCountries', verifyToken,customerInfoController.getCountries);

//getActiveCountries
router.get('/getStatesByCountry', verifyToken,customerInfoController.getStatesByCountry);

//Deleted Address
router.post('/deleteAddress/:id', verifyToken,customerInfoController.deleteAddress);

module.exports = router;