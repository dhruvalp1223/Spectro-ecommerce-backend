const express = require('express');
const router = express.Router();
const stateController = require('../../controllers/admin/stateController');
const verifyToken = require('../../middleware/authMiddleware'); 
const State = require('../../models/State')
const validate = require('../../middleware/validationMiddleware')

router.post('/addState',verifyToken,validate(State), stateController.addState);
router.post('/updateState',verifyToken,validate(State), stateController.updateState);
router.get('/getStates',verifyToken, stateController.getStates);
router.get('/getActiveStates',verifyToken, stateController.getActiveStates);
router.get('/getStateById/:id',verifyToken, stateController.getStateById);
router.post('/stateActiveDeActive',verifyToken, stateController.stateActiveDeActive);

module.exports = router;