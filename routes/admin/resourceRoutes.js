const express = require('express');
const router = express.Router();
const resourceController = require('../../controllers/admin/resourceController');
const verifyToken = require('../../middleware/authMiddleware'); 
const Resource = require('../../models/Resource')
const validate = require('../../middleware/validationMiddleware')

router.post('/addResource',verifyToken,validate(Resource),resourceController.addResource);
router.post('/updateResource',verifyToken, validate(Resource),resourceController.updateResource);
router.get('/getResources', resourceController.getResources);
router.post('/ResourceActiveDeActive',verifyToken, resourceController.ResourceActiveDeActive);

module.exports = router;    