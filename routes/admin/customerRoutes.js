const express = require('express');
const router = express.Router();
const Customer = require('../../models/Customer')
const CustomerAddress = require('../../models/CustomerAddress')
const customerController = require('../../controllers/admin/customerController');
const customerAddressController = require('../../controllers/admin/customerAddressController');
const verifyToken = require('../../middleware/authMiddleware'); 
const validate = require('../../middleware/validationMiddleware')

//Customer Info
router.post('/addCustomer',verifyToken,validate(Customer), customerController.addCustomer);
router.post('/updateCustomer',verifyToken,validate(Customer), customerController.updateCustomer);
router.get('/getAllCustomer',verifyToken, customerController.getAllCustomer);
router.get('/getCustomerById/:id',verifyToken, customerController.getCustomerById);
router.post('/CustomerMultiActiveDeActive',verifyToken, customerController.CustomerMultiActiveDeActive);
router.post('/updatePasswordByAdmin',verifyToken, customerController.updatePasswordByAdmin);


//CustomerAddresses
router.post('/customeraddress/addCustomerAddress',verifyToken,validate(CustomerAddress), customerAddressController.addCustomerAddress);
router.post('/customeraddress/updateCustomerAddress',verifyToken,validate(CustomerAddress), customerAddressController.updateCustomerAddress);
router.get('/customeraddress/getAllCustomerAddress',verifyToken, customerAddressController.getAllCustomerAddress);
router.get('/customeraddress/getCustomerAddressById/:id',verifyToken, customerAddressController.getCustomerAddressById);
router.post('/customeraddress/CustomerAddressActiveDeActive',verifyToken, customerAddressController.CustomerAddressActiveDeActive);
module.exports = router;