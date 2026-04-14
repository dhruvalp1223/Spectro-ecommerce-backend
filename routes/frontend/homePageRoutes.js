const express = require('express');
const router = express.Router();
const homePageController = require('../../controllers/frontend/homePageController');
const verifyToken = require('../../middleware/frontendAuthMiddleware'); 

//getFeaturedProductData
router.get('/getFeaturedProductData',homePageController.getFeaturedProductData);

//getGeneralSettingsData
router.get('/getGeneralSettingsData', homePageController.getGeneralSettingsData);

//getCategoriesData That use in Footer
router.get('/getCategoriesData',homePageController.getCategoriesData);

//getHeaderCategories
router.get('/getHeaderCategoriesData',homePageController.getHeaderCategoriesData);

//getHomePageCategories
router.get('/getHomePageCategories',homePageController.getHomePageCategories);

//getNewsItemsData
router.get('/getNewsItemsData', homePageController.getNewsItemsData);

//getPagesData
router.get('/getPagesData', homePageController.getPagesData);

//getSliderCurrentAllData
router.get('/getSliderCurrentAllData', homePageController.getSliderCurrentAllData);

//addNewsLetter
router.post('/addNewsLetter', homePageController.addNewsLetter);




module.exports = router;