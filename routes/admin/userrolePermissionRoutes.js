const express = require("express");
const userRolePermissionController = require("../../controllers/admin/userRolePermissionController");
const verifyToken = require('../../middleware/authMiddleware'); 
const UserRolePermission = require('../../models/UserRolePermission')
const validate = require('../../middleware/validationMiddleware')

const router = express.Router();


router.get("/getUserRoleWisePermissions",verifyToken, userRolePermissionController.getUserRoleWisePermissions);

router.get("/getUserSidebarMenu",verifyToken, userRolePermissionController.getUserSidebarMenu);

router.get("/getUsermenupermissionById",verifyToken, userRolePermissionController.getUsermenupermissionById);

router.post("/addOrUpdateUserRoleWisePermission",verifyToken,validate(UserRolePermission), userRolePermissionController.addOrUpdateUserRoleWisePermission);

module.exports = router;