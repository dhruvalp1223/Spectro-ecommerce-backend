// routes/menuMaster.js
const express = require("express");
const MenuMaster = require('../../models/MenuMaster')
const validate = require('../../middleware/validationMiddleware')
const menuMasterController = require("../../controllers/admin/menuMasterController");
const verifyToken = require('../../middleware/authMiddleware'); 

const router = express.Router();

// GET all categories
router.get("/getAllMenus",verifyToken, menuMasterController.getAllMenus);

router.get("/getMenuById/:id",verifyToken, menuMasterController.getMenuById);

router.get("/getAllMenuSubMenu",verifyToken, menuMasterController.getAllMenuSubMenu);

router.get("/getActiveMenus",verifyToken, menuMasterController.getActiveMenus);

router.post("/MenuActiveDeActive",verifyToken, menuMasterController.MenuActiveDeActive);

router.post("/addMenu",verifyToken,validate(MenuMaster), menuMasterController.addMenu);

router.post("/updateMenu",verifyToken,validate(MenuMaster), menuMasterController.updateMenu);

router.post("/deleteMenu/:id",verifyToken, menuMasterController.deleteMenu);

module.exports = router;