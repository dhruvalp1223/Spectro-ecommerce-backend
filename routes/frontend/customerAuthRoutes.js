const express = require('express');
const router = express.Router();
const customerAuthController = require('../../controllers/frontend/customerAuthController');
//Customer Info
router.post('/register',customerAuthController.register);
router.post('/login', customerAuthController.login);
router.post('/forgotPassword', customerAuthController.forgotPassword);
router.post('/forgotresendOTP', customerAuthController.forgotresendOTP);
router.post('/verifyPasswordResetOTP', customerAuthController.verifyPasswordResetOTP);
router.post('/resetPassword', customerAuthController.resetPassword);

module.exports = router;