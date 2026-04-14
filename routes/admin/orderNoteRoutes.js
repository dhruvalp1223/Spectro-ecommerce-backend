const express = require('express');
const router = express.Router();
const OrderNote = require('../../models/OrderNote')
const validate = require('../../middleware/validationMiddleware')
const orderNotesController = require('../../controllers/admin/orderNotesController');
const verifyToken = require('../../middleware/authMiddleware'); 
const upload = require("../../config/multer"); // Import multer configuration

router.post('/addOrderNote',verifyToken,upload.single('orderNotesImage'),validate(OrderNote), orderNotesController.addOrderNote);
router.get('/getAllOrderNotes',verifyToken, orderNotesController.getAllOrderNotes);
router.get('/downloadOrderNotesImage/:id', orderNotesController.downloadOrderNotesImage);

router.post('/orderNoteActiveDeActive',verifyToken, orderNotesController.OrderNoteActiveDeActive);


module.exports = router;