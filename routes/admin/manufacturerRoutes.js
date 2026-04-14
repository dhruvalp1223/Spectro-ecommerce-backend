const express = require('express');
const router = express.Router();
const Manufacturer = require('../../models/Manufacturer')
const validate = require('../../middleware/validationMiddleware')
const manufacturerController = require('../../controllers/admin/manufacturerController');
const verifyToken = require('../../middleware/authMiddleware'); 
const upload = require("../../config/multer"); // Import multer configuration

router.post('/addManufacturer',verifyToken,upload.single('manufacturerImage'),validate(Manufacturer), manufacturerController.addManufacturer);
router.post('/updateManufacturer',verifyToken,upload.single('manufacturerImage'),validate(Manufacturer), manufacturerController.updateManufacturer);
router.get('/getAllManufacturer',verifyToken, manufacturerController.getAllManufacturer);
router.get('/getManufacturerById/:id',verifyToken, manufacturerController.getManufacturerById);
router.post('/manufacturerMultiActiveDeActive',verifyToken, manufacturerController.ManufacturerMultiActiveDeActive);
router.get('/getActiveManufacturer',verifyToken, manufacturerController.getActiveManufacturer);
router.get('/getProductsByManufacturerId',verifyToken, manufacturerController.getProductsByManufacturerId);
router.post('/assignManufacturerToProducts',verifyToken, manufacturerController.assignManufacturerToProducts);
router.post('/removeAssignManufacturerToProduct',verifyToken, manufacturerController.removeAssignManufacturerToProduct);





module.exports = router;