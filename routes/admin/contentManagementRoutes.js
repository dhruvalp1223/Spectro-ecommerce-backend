const express = require('express');
const router = express.Router();
const Pages = require('../../models/Pages')
const NewsItems = require('../../models/NewsItems')
const BlogPosts = require('../../models/BlogPosts')

const pagesController = require('../../controllers/admin/pagesController');
const newsItemsController = require('../../controllers/admin/newsItemsController');
const blogPostsController = require('../../controllers/admin/blogPostsController');


const verifyToken = require('../../middleware/authMiddleware'); 
const validate = require('../../middleware/validationMiddleware')


//Pages
router.post('/pages/addPages',verifyToken,validate(Pages), pagesController.addPages);
router.post('/pages/updatePages',verifyToken,validate(Pages), pagesController.updatePages);
router.get('/pages/getAllPages',verifyToken, pagesController.getAllPages);
router.get('/pages/getPagesById/:id',verifyToken, pagesController.getPagesById);
router.post('/pages/PagesActiveDeActive',verifyToken, pagesController.PagesActiveDeActive);

//NewsItem
router.post('/newsitem/addNewsItem',verifyToken,validate(NewsItems), newsItemsController.addNewsItem);
router.post('/newsitem/updateNewsItem',verifyToken,validate(NewsItems), newsItemsController.updateNewsItem);
router.get('/newsitem/getAllNewsItem',verifyToken, newsItemsController.getAllNewsItem);
router.get('/newsitem/getNewsItemById/:id',verifyToken, newsItemsController.getNewsItemById);
router.post('/newsitem/NewsItemActiveDeActive',verifyToken, newsItemsController.NewsItemActiveDeActive);

//NewsItem
router.post('/blogpost/addBlogPosts',verifyToken,validate(BlogPosts), blogPostsController.addBlogPosts);
router.post('/blogpost/updateBlogPosts',verifyToken,validate(BlogPosts), blogPostsController.updateBlogPosts);
router.get('/blogpost/getAllBlogPosts',verifyToken, blogPostsController.getAllBlogPosts);
router.get('/blogpost/getBlogPostsById/:id',verifyToken, blogPostsController.getBlogPostsById);
router.post('/blogpost/BlogPostsActiveDeActive',verifyToken, blogPostsController.BlogPostsActiveDeActive);

module.exports = router;