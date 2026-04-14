const express = require('express');
const router = express.Router();
const RoleMaster = require('../../models/RoleMaster')
const validate = require('../../middleware/validationMiddleware')
const roleMasterController = require('../../controllers/admin/roleMasterController');
const verifyToken = require('../../middleware/authMiddleware'); 

router.post('/addRole',verifyToken,validate(RoleMaster),roleMasterController.addRole);
router.post('/updateRole',verifyToken,validate(RoleMaster), roleMasterController.updateRole);
router.get('/getAllRole',verifyToken, roleMasterController.getAllRoles);
router.get('/getActiveRoleMaster',verifyToken, roleMasterController.getActiveRoleMaster);

router.get('/getRoleById/:id',verifyToken, roleMasterController.getRoleById);
// router.post('/rolemaster/deleteRole/:id',verifyToken, roleMasterController.deleteRole);
router.post('/RoleActiveDeActive',verifyToken, roleMasterController.RoleActiveDeActive);


module.exports = router;    