const express = require('express');
const router = express.Router();
const authController = require('../../controllers/admin/AdminauthController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/updatePassword',verifyToken, authController.updatePassword);

module.exports = router;