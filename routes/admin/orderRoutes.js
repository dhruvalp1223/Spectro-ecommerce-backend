const express = require('express');
const router = express.Router();
const Order = require('../../models/Order')
const validate = require('../../middleware/validationMiddleware')
const orderController = require('../../controllers/admin/orderController');
const verifyToken = require('../../middleware/authMiddleware'); 
const upload = require("../../config/multer"); // Import multer configuration

// router.post('/addManufacturer',verifyToken,upload.single('manufacturerImage'),validate(Manufacturer), manufacturerController.addManufacturer);
// router.post('/updateManufacturer',verifyToken,upload.single('manufacturerImage'),validate(Manufacturer), manufacturerController.updateManufacturer);
router.get('/getAllOrders',verifyToken, orderController.getAllOrders);

router.get('/getOrderDetailsByOrderId/:orderId',verifyToken, orderController.getOrderDetailsByOrderId);

router.post('/updateOrderStatus',verifyToken, orderController.updateOrderStatus);

router.get('/getShippingAddressById/:id',verifyToken, orderController.getShippingAddressById);

router.get('/getBillingAddressById/:id',verifyToken, orderController.getBillingAddressById);

router.post('/updateBillingAddress',verifyToken, orderController.updateBillingAddress);

router.post('/updateShippingAddress',verifyToken, orderController.updateShippingAddress);

router.get('/generateInvoicesZip/:selectedOrderIds', orderController.generateInvoicesZip);


module.exports = router;