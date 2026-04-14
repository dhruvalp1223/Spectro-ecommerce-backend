const MultiMediaImage = require("../../models/MultiMediaImage");
const MultiMediaVideo = require("../../models/MultiMediaVideo");
const responseHandler = require("../../utils/responseHandler");

exports.addMultiMediaImage = async (req, res) => {
    try {
        const { productId, alter, title, order } = req.body;
                if(!productId){
                    return responseHandler.errorResponse(res,'RequiredField')
                }
        const multimediaImage = req.file ? req.file.originalname : null;

        const newadd = await MultiMediaImage.createNew({
            productId,
            multimediaImage,
            alter,
            title,
            order,
            createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newadd);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getAllMultiMediaImage = async (req, res) => {
    try {
        const { page = 1, limit, productId } = req.query;

        const query = { productId };

        const skip = (page - 1) * limit;

        // Count total records matching the query
        const totalRecords = await MultiMediaImage.countDocuments(query);

        // Fetch multimedia images based on the query
        const multiMediaImages = await MultiMediaImage.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        const getDatas = multiMediaImages.map((data) => ({
            ...data.toObject(),
            multimediaImage: data.multimediaImage
                ? `multimediaImages/${data.multimediaImage}`
                : null,
        }));

        // Return success response with transformed data
        responseHandler.successResponse(res, "GetAllDataSuccess", {
            multimediaImages: getDatas,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        // Return error response
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getActiveMultiMediaImage = async (req, res) => {
    try {
        const {  productId } = req.query;

        const query = { productId ,isDeleted:false};



        // Fetch multimedia images based on the query
        const multiMediaImages = await MultiMediaImage.getData({
            sort: { order: 1 },
            query,
        });

        const getDatas = multiMediaImages.map((data) => ({
            ...data,
            multimediaImage: data.multimediaImage
                ? `multimediaImages/${data.multimediaImage}`
                : null,
        }));

        // Return success response with transformed data
        responseHandler.successResponse(res, "GetAllDataSuccess",getDatas);
    } catch (error) {
        // Return error response
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getMultiMediaImageById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const result = await MultiMediaImage.getById(id);

        const getData = {
            ...result.toObject(),
            multimediaImage: result.multimediaImage
                ? `multimediaImages/${result.multimediaImage}`
                : null,
        };

        responseHandler.successResponse(res, 'GetDataByIdSuccess', getData);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update 
exports.updateMultiMediaImage = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        if (req.file) {
            updates.multimediaImage = req.file.originalname;
        }

        const updated = await MultiMediaImage.updateById(id, { ...updates, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.MultiMediaImageActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await MultiMediaImage.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'Success', updated);
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.addMultiMediaVideo = async (req, res) => {
    try {
        const { productId, multimediaVideoUrl, order } = req.body;
        if(!productId){
            return responseHandler.errorResponse(res,'RequiredField')
        }

        const newadd = await MultiMediaVideo.createNew({
            productId,
            multimediaVideoUrl,
            order,
            createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newadd);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getAllMultiMediaVideo = async (req, res) => {
    try {
        const { page = 1, limit, productId } = req.query;

        const query = {
            productId,
        };

        const skip = (page - 1) * limit;

        const totalRecords = await MultiMediaVideo.countDocuments(query);

        const multiMediaVideos = await MultiMediaVideo.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            multiMediaVideos,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getMultiMediaVideoById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const result = await MultiMediaVideo.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateMultiMediaVideo = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const updated = await MultiMediaVideo.updateById(id, { ...updates, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.MultiMediaVideoActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await MultiMediaVideo.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};