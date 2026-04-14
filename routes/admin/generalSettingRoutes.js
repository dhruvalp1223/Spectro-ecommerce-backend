const express = require('express');
const router = express.Router();
const GeneralSetting = require('../../models/GeneralSetting')
const validate = require('../../middleware/validationMiddleware')
const generalSettingController = require('../../controllers/admin/generalSettingController');
const verifyToken = require('../../middleware/authMiddleware'); 
const upload = require("../../config/multer"); // Import multer configuration

router.get('/getGeneralSetting',verifyToken, generalSettingController.getGeneralSetting);
router.post('/createOrUpdateGeneralSetting',verifyToken, upload.fields([
    { name: 'storeLogo', maxCount: 1 },
    { name: 'pdfLogo', maxCount: 1 },
    { name: 'faviconIcon', maxCount: 1 },
    { name: 'footerLogo', maxCount: 1 },
]), generalSettingController.createOrUpdateGeneralSetting);

module.exports = router;