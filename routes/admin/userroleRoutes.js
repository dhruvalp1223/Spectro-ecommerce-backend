const express = require('express');
const router = express.Router();
const userRoleController = require('../../controllers/admin/userRoleController');
const verifyToken = require('../../middleware/authMiddleware'); 
const upload = require("../../config/multer"); // Import multer configuration
const AdminUser = require('../../models/AdminUser')
const validate = require('../../middleware/validationMiddleware')

router.post('/addUser',verifyToken, upload.single('profileImage'),validate(AdminUser),userRoleController.addUser);
router.post('/updateUser',verifyToken, upload.single('profileImage'),validate(AdminUser), userRoleController.updateUser);
router.get('/getAllUsers',verifyToken, userRoleController.getAllUsers);
router.post('/changePasswordByAdmin',verifyToken, userRoleController.changePasswordByAdmin);

router.get('/getUserById/:id',verifyToken, userRoleController.getUserById);
router.get('/getUserByroleId/:roleId',verifyToken, userRoleController.getUserByRoleId);
router.post('/deleteUser/:id',verifyToken, userRoleController.deleteUser);
router.post('/UserActiveDeActive',verifyToken, userRoleController.UserActiveDeActive);

module.exports = router;    