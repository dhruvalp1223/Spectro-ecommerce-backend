const BlogPosts = require("../../models/BlogPosts");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addBlogPosts = async (req, res) => {
    try {
        const { title, body,bodyOverview,tags, allowComments,includeInSitemap, startDate, endDate, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription } = req.body;

        const existingData = await BlogPosts.findOneData({ title });

        if (existingData) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await BlogPosts.createNew({
            title, body,bodyOverview,tags, allowComments,includeInSitemap, startDate, endDate, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription ,createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllBlogPosts  = async (req, res) => {
    try {
        const { page = 1, limit, title = "" } = req.query;

        const searchTitle = title.trim();

        let query = { status: 1 };

        if (searchTitle.length > 0) {
            query.title = { $regex: searchTitle, $options: "i" };  
        }


        const skip = (page - 1) * limit;

        const totalRecords = await BlogPosts.countDocuments(query);

        const blogPosts = await BlogPosts.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            blogPosts,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getBlogPostsById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const getData = await BlogPosts.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', getData);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateBlogPosts = async (req, res) => {
    try {
        const { id,title, body,bodyOverview,tags, allowComments,includeInSitemap, startDate, endDate, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription} = req.body;

        if (!id) {
            return responseHandler.errorResponse(res, 'RequiredField')
        }

        const updated = await BlogPosts.updateById(id, { title, body,bodyOverview,tags, allowComments,includeInSitemap, startDate, endDate, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.BlogPostsActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await BlogPosts.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};