const express = require('express');
const router = express.Router();
const Currency = require('../../models/Currency')
const validate = require('../../middleware/validationMiddleware')
const currencyController = require('../../controllers/admin/currencyController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addCurrency',verifyToken,validate(Currency), currencyController.addCurrency);
router.post('/updateCurrency',verifyToken,validate(Currency), currencyController.updateCurrency);
router.post('/updatePrimaryExchangeRateCurrency',verifyToken, currencyController.updatePrimaryExchangeRateCurrency);
router.post('/updatePrimaryStoreCurrency',verifyToken, currencyController.updatePrimaryStoreCurrency);
router.get('/getAllCurrencies',verifyToken, currencyController.getAllCurrencies);
router.get('/getCurrencyById/:id',verifyToken, currencyController.getCurrencyById);
router.post('/deleteCurrency/:id',verifyToken, currencyController.deleteCurrency);
router.post('/CurrencyActiveDeActive',verifyToken, currencyController.CurrencyActiveDeActive);

module.exports = router;