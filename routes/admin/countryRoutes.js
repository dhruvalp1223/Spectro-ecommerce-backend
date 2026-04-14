const express = require('express');
const router = express.Router();
const Country = require('../../models/Country')
const countryController = require('../../controllers/admin/countryController');
const verifyToken = require('../../middleware/authMiddleware'); 
const validate = require('../../middleware/validationMiddleware')

router.post('/addCountry',verifyToken,validate(Country), countryController.addCountry);
router.post('/updateCountry',verifyToken,validate(Country), countryController.updateCountry);
router.get('/getAllCountries',verifyToken, countryController.getAllCountries);
router.get('/getCountryById/:id',verifyToken, countryController.getCountryById);
router.get('/getActiveCountries',verifyToken, countryController.getActiveCountries);
router.post('/CountryMultiActiveDeActive',verifyToken, countryController.CountryMultiActiveDeActive);

module.exports = router;