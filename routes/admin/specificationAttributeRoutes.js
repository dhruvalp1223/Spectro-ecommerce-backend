const express = require('express');
const router = express.Router();
const SpecificationAttribute = require('../../models/SpecificationAttribute')
const validate = require('../../middleware/validationMiddleware')
const specificationAttributeController = require('../../controllers/admin/specificationAttributeController');
const verifyToken = require('../../middleware/authMiddleware'); 
const SpecificationAttributeGroup = require('../../models/SpecificationAttributeGroup')
const specificationAttributeGroupController = require('../../controllers/admin/specificationAttributeGroupController');
const SpecificationAttributeOption = require('../../models/SpecificationAttributeOption')
const specificationAttributeOptionController = require('../../controllers/admin/specificationAttributeOptionController');

//specificationAttribute
router.post('/specificationAttribute/addSpecificationAttribute',verifyToken,validate(SpecificationAttribute), specificationAttributeController.addSpecificationAttribute);
router.post('/specificationAttribute/updateSpecificationAttribute',verifyToken,validate(SpecificationAttribute), specificationAttributeController.updateSpecificationAttribute);
router.get('/specificationAttribute/getAllSpecificationAttribute',verifyToken, specificationAttributeController.getAllSpecificationAttribute);
router.get('/specificationAttribute/getSpecificationAttributeById/:id',verifyToken, specificationAttributeController.getSpecificationAttributeById);
router.post('/specificationAttribute/SpecificationAttributeMultiActiveDeActive',verifyToken, specificationAttributeController.SpecificationAttributeMultiActiveDeActive);
router.get('/specificationAttribute/getActiveSpecificationAttribute',verifyToken, specificationAttributeController.getActiveSpecificationAttribute);


///specificationAttributeGroup
router.post('/specificationAttributeGroup/addSpecificationAttributeGroup',verifyToken,validate(SpecificationAttributeGroup), specificationAttributeGroupController.addSpecificationAttributeGroup);
router.post('/specificationAttributeGroup/updateSpecificationAttributeGroup',verifyToken,validate(SpecificationAttributeGroup), specificationAttributeGroupController.updateSpecificationAttributeGroup);
router.get('/specificationAttributeGroup/getAllSpecificationAttributeGroup',verifyToken, specificationAttributeGroupController.getAllSpecificationAttributeGroup);
router.get('/specificationAttributeGroup/getSpecificationAttributeGroupById/:id',verifyToken, specificationAttributeGroupController.getSpecificationAttributeGroupById);
router.post('/specificationAttributeGroup/SpecificationAttributeGroupActiveDeActive',verifyToken, specificationAttributeGroupController.SpecificationAttributeGroupActiveDeActive);
router.get('/specificationAttributeGroup/getActiveSpecificationAttributeGroup',verifyToken, specificationAttributeGroupController.getActiveSpecificationAttributeGroup);



//specificationAttributeOption
router.post('/specificationAttributeOption/addSpecificationAttributeOption',verifyToken,validate(SpecificationAttributeOption), specificationAttributeOptionController.addSpecificationAttributeOption);
router.post('/specificationAttributeOption/updateSpecificationAttributeOption',verifyToken,validate(SpecificationAttributeOption), specificationAttributeOptionController.updateSpecificationAttributeOption);
router.get('/specificationAttributeOption/getAllSpecificationAttributeOption',verifyToken, specificationAttributeOptionController.getAllSpecificationAttributeOption);
router.get('/specificationAttributeOption/getSpecificationAttributeOptionById/:id',verifyToken, specificationAttributeOptionController.getSpecificationAttributeOptionById);
router.post('/specificationAttributeOption/SpecificationAttributeOptionActiveDeActive',verifyToken, specificationAttributeOptionController.SpecificationAttributeOptionActiveDeActive);
router.get('/specificationAttributeOption/getActiveSpecificationAttributeOption',verifyToken, specificationAttributeOptionController.getActiveSpecificationAttributeOption);


module.exports = router;