const express = require('express');
const router = express.Router();
const sliderMasterController = require('../../controllers/admin/sliderMasterController');
const verifyToken = require('../../middleware/authMiddleware');
const Slider = require('../../models/SliderMaster')
const validate = require('../../middleware/validationMiddleware')
const upload = require("../../config/multer"); // Import multer configuration

//addSlider
router.post('/addSlider', verifyToken, upload.fields([
    { name: 'sliderImage', maxCount: 1 },
    { name: 'backgroundImage', maxCount: 1 }
]), validate(Slider), sliderMasterController.addSlider);

//updateSlider
router.post('/updateSlider', verifyToken, upload.fields([
    { name: 'sliderImage', maxCount: 1 },
    { name: 'backgroundImage', maxCount: 1 }
]), validate(Slider), sliderMasterController.updateSlider);

//getAllSlider
router.get('/getAllSlider', verifyToken, sliderMasterController.getAllSlider);

//getSliderById
router.get('/getSliderById/:id', verifyToken, sliderMasterController.getSliderById);

//SliderActiveDeActive
router.post('/sliderActiveDeActive', verifyToken, sliderMasterController.SliderActiveDeActive);

module.exports = router;    