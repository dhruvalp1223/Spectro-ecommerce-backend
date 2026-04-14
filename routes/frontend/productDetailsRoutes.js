const express = require('express');
const router = express.Router();
const productDetailsController = require('../../controllers/frontend/productDetailsController');
const verifyToken = require('../../middleware/frontendAuthMiddleware'); 
const validate = require('../../middleware/validationMiddleware')
const Review = require('../../models/Review')

//getAllManufacturerData
router.get('/getProductDetails/:id',productDetailsController.getProductDetails);

//call this api when change   
router.get('/getRecalculatedProductDetails',productDetailsController.getRecalculatedProductDetails);

//add review api
router.post('/addReview',verifyToken,validate(Review),productDetailsController.addReview);

//related Product Details
router.get('/getRelatedProducts',productDetailsController.getRelatedProducts);

//related Product Details
router.get('/getAllReviewsByProduct/:productId',productDetailsController.getAllReviewsByProduct);

router.get('/getSpecificationByAttributeValue',productDetailsController.getSpecificationByAttributeValue);

router.get('/getProductMultiMediaImage',productDetailsController.getProductMultiMediaImage);


module.exports = router;