const express = require('express');
const router = express.Router();
const CustomerRole = require('../../models/CustomerRole')
const customerRoleController = require('../../controllers/admin/customerRoleController');
const verifyToken = require('../../middleware/authMiddleware'); 
const validate = require('../../middleware/validationMiddleware')

router.post('/addCustomerRole',verifyToken,validate(CustomerRole), customerRoleController.addCustomerRole);
router.post('/updateCustomerRole',verifyToken,validate(CustomerRole), customerRoleController.updateCustomerRole);
router.get('/getAllCustomerRole',verifyToken, customerRoleController.getAllCustomerRole);
router.get('/getActiveCustomerRole',verifyToken, customerRoleController.getActiveCustomerRole);

router.get('/getCustomerRoleById/:id',verifyToken, customerRoleController.getCustomerRoleById);
router.post('/CustomerRoleActiveDeActive',verifyToken, customerRoleController.CustomerRoleActiveDeActive);

module.exports = router;