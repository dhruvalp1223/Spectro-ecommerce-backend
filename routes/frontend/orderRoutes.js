const express = require('express');
const router = express.Router();
const orderController = require('../../controllers/frontend/orderController');
const verifyToken = require('../../middleware/frontendAuthMiddleware'); 

//getAllManufacturerData
router.post('/addOrder',verifyToken,orderController.addOrder);

router.post('/cancelOrder',verifyToken,orderController.cancelOrder);

router.get('/getOrdersByCustomerId',verifyToken,orderController.getOrdersByCustomerId);


router.get('/generateInvoicePDF/:orderId', orderController.generateInvoicePDF);





module.exports = router;