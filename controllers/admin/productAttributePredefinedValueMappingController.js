const ProductAttributePredefinedValueMapping = require("../../models/ProductAttributeValueMapping");
const responseHandler = require("../../utils/responseHandler");

// Add ProductAttributePredefinedValueMapping
exports.addProductAttributePredefinedValueMapping = async (req, res) => {
    try {
        const { productAttributeMappingId, name, priceAdjustment, isPreSelected, pictureIds, order,
        } = req.body;

        const existing = await ProductAttributePredefinedValueMapping.findOne({ productAttributeMappingId, name });
        if (existing) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newspecificationAttribute = await ProductAttributePredefinedValueMapping.createNew({
            productAttributeMappingId,
            name,
            priceAdjustment,
            isPreSelected,
            pictureIds,
            order,
            // attributeValueTypeName,
            // rgbColor,
            // priceAdjustmentUsePercentage,
            // weightAdjustment,
            // cost,
            // associatedProductId,
            // customerEntersQuantity,
            // productQuantity,
            createdBy: req.user.id
        });

        responseHandler.successResponse(res, 'AddSuccess', newspecificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getAllProductAttributePredefinedValueMapping = async (req, res) => {
    try {
        const { page = 1, limit, productAttributeMappingId } = req.query;

        // if (!productAttributeMappingId) {
        //     responseHandler.errorResponse(res, 'InvalidRequest')
        // }

        const query = { productAttributeMappingId };

        const skip = (page - 1) * limit;

        const totalRecords = await ProductAttributePredefinedValueMapping.countDocuments(query);

        const result = await ProductAttributePredefinedValueMapping.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            productAttributePredefinedValueMappings: result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getActiveProductAttributePredefinedValueMapping = async (req, res) => {
    try {
        const { productAttributeMappingId } = req.query;

        if (!productAttributeMappingId) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const query = { productAttributeMappingId, isDeleted: false };

        const result = await ProductAttributePredefinedValueMapping.getData({ query: query });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getProductAttributePredefinedValueMappingById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await ProductAttributePredefinedValueMapping.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateProductAttributePredefinedValueMapping = async (req, res) => {
    try {
        const { id, productAttributeMappingId, name,
            priceAdjustment, isPreSelected, pictureIds, order } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const existing = await ProductAttributePredefinedValueMapping.findOne({
            productAttributeMappingId,
            name,
            _id: { $ne: id } // Ensure it's not the same record
          });
      
          if (existing) {
            return responseHandler.errorResponse(res, "AlreadyExist");
          }


        const updated = await ProductAttributePredefinedValueMapping.updateById(id, {
            productAttributeMappingId, name, priceAdjustment, isPreSelected, pictureIds, order,
            updatedBy: req.user.id, updatedAt: Date.now()
        });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};

exports.ProductAttributePredefinedValueMappingActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await ProductAttributePredefinedValueMapping.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};