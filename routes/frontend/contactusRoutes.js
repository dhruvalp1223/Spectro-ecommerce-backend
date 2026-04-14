const express = require('express');
const router = express.Router();
const contactUsController = require('../../controllers/frontend/contactUsController');
const validate = require('../../middleware/validationMiddleware')
const ContactUs = require('../../models/ContactUs')

//getAllManufacturerData
router.post('/addContactUs',validate(ContactUs),contactUsController.addContactUs);

module.exports = router;