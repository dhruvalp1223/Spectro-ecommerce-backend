const express = require("express");
const RolewisePermissionController = require("../../controllers/admin/rolePermissionController");
const verifyToken = require('../../middleware/authMiddleware'); 
const RolePermission = require('../../models/RolePermission')
const validate = require('../../middleware/validationMiddleware')

const router = express.Router();


router.get("/getRoleWisePermissions/:roleId",verifyToken, RolewisePermissionController.getRoleWisePermissions);

// router.get("/getSidebarMenu",verifyToken, RolewisePermissionController.getSidebarMenu);

// router.get("/getmenupermissionById",verifyToken, RolewisePermissionController.getmenupermissionById);

router.post("/addOrUpdateRoleWisePermission",verifyToken,validate(RolePermission), RolewisePermissionController.addOrUpdateRoleWisePermission);

module.exports = router;