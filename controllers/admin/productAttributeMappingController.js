const ProductAttributeMapping = require("../../models/ProductAttributeMapping");
const ProductAttribute = require("../../models/ProductAttribute");

const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addProductAttributeMapping = async (req, res) => {
    try {
        const { productId, productAttributeId, isRequired, controlType, order } = req.body;

        const existing = await ProductAttributeMapping.findOne({ productAttributeId,productId });
        if (existing) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newspecificationAttribute = await ProductAttributeMapping.createNew({
            productId,
            productAttributeId,
            isRequired,
            controlType,
            // textPrompt,
            // defaultValue,
            // minimumLength,
            // maximumLength,
            // allowedFileExtension,
            // maximumFileSize,
            // enableCondition,
            // conditionAttributeId,
            // conditionAttributeValue,
            order,
            createdBy: req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newspecificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getAllProductAttributeMapping = async (req, res) => {
    try {
        const { page = 1, limit, productId } = req.query;

        if (!productId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');// Ensure no further code is executed
        }

        const query = { productId };
        const skip = (page - 1) * limit;

        const totalRecords = await ProductAttributeMapping.countDocuments(query);

        const result = await ProductAttributeMapping.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        const proAttributeIds = result
            .map(attr => attr.productAttributeId)
            .filter(id => id);

        const proAttributes = await ProductAttribute.find({ _id: { $in: proAttributeIds } })
            .select('_id productAttributeName')
            .lean();

        const proAttributeMap = proAttributes.reduce((acc, attr) => {
            acc[attr._id.toString()] = attr.productAttributeName;
            return acc;
        }, {});

        const data = result.map(attr => ({
            ...attr,
            productAttributeName: proAttributeMap[attr.productAttributeId?.toString()] || null,
        }));


        responseHandler.successResponse(res, "GetAllDataSuccess", {
            productAttributeMappings: data,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getActiveProductAttributeMapping = async (req, res) => {
    try {
        const { productId } = req.query;

        if (!productId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');// Ensure no further code is executed
        }

        const query = { productId, isDeleted: false };

        const result = await ProductAttributeMapping.getData({
            sort: { order: 1 },
            query
        });

        const proAttributeIds = result
            .map(attr => attr.productAttributeId)
            .filter(id => id);

        const proAttributes = await ProductAttribute.find({ _id: { $in: proAttributeIds } })
            .select('_id productAttributeName')
            .lean();

        const proAttributeMap = proAttributes.reduce((acc, attr) => {
            acc[attr._id.toString()] = attr.productAttributeName;
            return acc;
        }, {});

        const data = result.map(attr => ({
            ...attr,
            productAttributeName: proAttributeMap[attr.productAttributeId?.toString()] || null,
        }));


        responseHandler.successResponse(res, "GetAllDataSuccess", data);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getProductAttributeMappingById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await ProductAttributeMapping.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateProductAttributeMapping = async (req, res) => {
    try {
        const { id, productId, productAttributeId, isRequired, controlType, order } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        // const existing = await ProductAttributeMapping.findOne({ productAttributeId,productId });
        // if (existing) {
        //     return responseHandler.errorResponse(res, "AlreadyExist");
        // }

        const existing = await ProductAttributeMapping.findOne({
            productAttributeId,
            productId,
            _id: { $ne: id } // Ensure it's not the same record
          });
      
          if (existing) {
            return responseHandler.errorResponse(res, "AlreadyExist");
          }


        const updated = await ProductAttributeMapping.updateById(id, { productId, productAttributeId, isRequired, controlType, order, updatedBy: req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};

exports.ProductAttributeMappingActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await ProductAttributeMapping.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};