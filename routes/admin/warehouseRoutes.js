const express = require('express');
const router = express.Router();
const warehouseController = require('../../controllers/admin/warehouseController');
const verifyToken = require('../../middleware/authMiddleware'); 
const Warehouse = require('../../models/Warehouses')
const validate = require('../../middleware/validationMiddleware')

router.post('/warehouses/addWarehouse',verifyToken,validate(Warehouse),  warehouseController.addWarehouse);
router.post('/warehouses/updateWarehouse',verifyToken,validate(Warehouse), warehouseController.updateWarehouse);
router.get('/warehouses/getAllWarehouse',verifyToken, warehouseController.getAllWarehouse);
router.get('/warehouses/getActiveWarehouse',verifyToken, warehouseController.getActiveWarehouse);
router.get('/warehouses/getWarehouseById/:id',verifyToken, warehouseController.getWarehouseById);
router.post('/warehouses/WarehouseActiveDeActive',verifyToken, warehouseController.WarehouseActiveDeActive);

module.exports = router;    