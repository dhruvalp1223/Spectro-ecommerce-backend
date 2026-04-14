const NewsItems = require("../../models/NewsItems");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addNewsItem = async (req, res) => {
    try {
        const { title, shortDescription, fullDescription, allowComments, startDate, endDate, published, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order } = req.body;

        const existingData = await NewsItems.findOne({ title });
        if (existingData) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await NewsItems.createNew({
            title, shortDescription, fullDescription, allowComments, startDate, endDate, published, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order,createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllNewsItem  = async (req, res) => {
    try {
        const { page = 1, limit, title="" } = req.query;

        const searchTitle = title.trim();

        let query = { status: 1 };

        if (searchTitle.length > 0) {
            query.title = { $regex: searchTitle, $options: "i" };  
        }

        const skip = (page - 1) * limit;

        const totalRecords = await NewsItems.countDocuments(query);

        const newsItems = await NewsItems.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            newsItems,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getNewsItemById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const getData = await NewsItems.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', getData);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateNewsItem  = async (req, res) => {
    try {
        const { id, title, shortDescription, fullDescription, allowComments, startDate, endDate, published, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order} = req.body;

        if (!id) {
            return responseHandler.errorResponse(res, 'RequiredField')
        }

        const updated = await NewsItems.updateById(id, { title, shortDescription, fullDescription, allowComments, startDate, endDate, published, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.NewsItemActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await NewsItems.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};