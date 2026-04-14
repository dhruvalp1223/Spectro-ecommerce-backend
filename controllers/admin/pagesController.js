const Pages = require("../../models/Pages");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addPages = async (req, res) => {
    try {
        const { title, body, systemName, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order } = req.body;

        const existingData = await Pages.findOne({ title });
        if (existingData) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await Pages.createNew({
            title, body , systemName, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order,createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getAllPages = async (req, res) => {
    try {
        const { page = 1, limit, systemName = "" } = req.query;
        
        const systemNameQuery =
        systemName.trim() !== ""
        ? { systemName: { $regex: `${systemName}`, $options: "i" } }
        : {};
        
        const query = {...systemNameQuery};
        // Pagination logic
        const skip = (page - 1) * limit;
        
        const totalRecords = await Pages.countDocuments(query);

        const pages = await Pages.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },  // Sort by order (adjust this if necessary)
            query,
        });

        // Send the response with the data
        responseHandler.successResponse(res, "GetAllDataSuccess", {
            pages,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};






exports.getPagesById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const getData = await Pages.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', getData);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




// Update Language
exports.updatePages = async (req, res) => {
    try {
        const { id, title, body , systemName, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order } = req.body;

        if (!id) {
            return responseHandler.errorResponse(res, 'RequiredField')
        }
        
        const updated = await Pages.updateById(id, {  title, body, systemName, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription, order, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.PagesActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await Pages.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

