const express = require('express');
const router = express.Router();
const Shipment = require('../../models/Shipment')
const validate = require('../../middleware/validationMiddleware')
const shipmentController = require('../../controllers/admin/shipmentController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addShipment',verifyToken,validate(Shipment),shipmentController.addShipment);
router.post('/updateShipment',verifyToken,validate(Shipment), shipmentController.updateShipment);
router.get('/getAllShipment',verifyToken, shipmentController.getAllShipment);
router.get('/getShipmentById/:id',verifyToken, shipmentController.getShipmentById);
router.post('/shipmentActiveDeActive',verifyToken, shipmentController.ShipmentActiveDeActive);


module.exports = router;    