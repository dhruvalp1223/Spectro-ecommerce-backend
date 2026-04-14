const express = require('express');
const router = express.Router();
const Language = require('../../models/Language')
const validate = require('../../middleware/validationMiddleware')
const languageController = require('../../controllers/admin/languageController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addLanguage',verifyToken,validate(Language), languageController.addLanguage);
router.post('/updateLanguage',verifyToken,validate(Language), languageController.updateLanguage);
router.get('/getAllLanguages',verifyToken, languageController.getLanguages);
router.get('/getLanguageById/:id',verifyToken, languageController.getLanguageById);
router.post('/deleteLanguage/:id',verifyToken, languageController.deleteLanguage);
router.post('/LanguageActiveDeActive',verifyToken, languageController.LanguageActiveDeActive);

module.exports = router;