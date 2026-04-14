const express = require('express');
const router = express.Router();
const EmailAccount = require('../../models/EmailAccount')
const validate = require('../../middleware/validationMiddleware')
const emailAccountController = require('../../controllers/admin/emailAccountController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addEmailAccount',verifyToken,validate(EmailAccount), emailAccountController.addEmailAccount);
router.post('/updateEmailAccount', verifyToken,validate(EmailAccount),emailAccountController.updateEmailAccount);
router.get('/getAllEmailAccounts',verifyToken, emailAccountController.getAllEmailAccounts);
router.post('/SetIsDefault',verifyToken, emailAccountController.SetIsDefault);
router.get('/getEmailAccountById/:id',verifyToken, emailAccountController.getEmailAccountById);
// router.post('/emailaccount/deleteEmailAccount/:id',verifyToken, emailAccountController.deleteEmailAccount);
router.post('/emailAccountActiveDeActive',verifyToken, emailAccountController.emailAccountActiveDeActive);
router.post('/changeEmailAccountPassword',verifyToken, emailAccountController.changeEmailAccountPassword);


module.exports = router;