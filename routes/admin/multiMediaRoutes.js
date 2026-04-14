const express = require('express');
const router = express.Router();
const MultiMediaImage = require('../../models/MultiMediaImage')
const multiMediaController = require('../../controllers/admin/multiMediaController');
const verifyToken = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validationMiddleware')
const MultiMediaVideo = require('../../models/MultiMediaVideo')
const upload = require("../../config/multer"); // Import multer configuration

//MultiMediaImage
router.post('/addMultiMediaImage', verifyToken,upload.single('multimediaImage'), validate(MultiMediaImage), multiMediaController.addMultiMediaImage);
router.post('/updateMultiMediaImage', verifyToken,upload.single('multimediaImage'), validate(MultiMediaImage), multiMediaController.updateMultiMediaImage);
router.get('/getAllMultiMediaImage', verifyToken, multiMediaController.getAllMultiMediaImage);
router.get('/getActiveMultiMediaImage', verifyToken, multiMediaController.getActiveMultiMediaImage);
router.get('/getMultiMediaImageById/:id', verifyToken, multiMediaController.getMultiMediaImageById);
router.post('/MultiMediaImageActiveDeActive', verifyToken, multiMediaController.MultiMediaImageActiveDeActive);


//MultiMediaVideo
router.post('/addMultiMediaVideo', verifyToken, validate(MultiMediaVideo), multiMediaController.addMultiMediaVideo);
router.post('/updateMultiMediaVideo', verifyToken, validate(MultiMediaVideo), multiMediaController.updateMultiMediaVideo);
router.get('/getAllMultiMediaVideo', verifyToken, multiMediaController.getAllMultiMediaVideo);
router.get('/getMultiMediaVideoById/:id', verifyToken, multiMediaController.getMultiMediaVideoById);
router.post('/MultiMediaVideoActiveDeActive', verifyToken, multiMediaController.MultiMediaVideoActiveDeActive);
module.exports = router;