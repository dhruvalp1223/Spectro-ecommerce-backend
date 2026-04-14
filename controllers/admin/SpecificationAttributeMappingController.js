const ProductSpecificationAttribute = require("../../models/SpecificationAttributeMapping");
const SpecificationAttribute = require("../../models/SpecificationAttribute");
const ProductAttribute = require("../../models/ProductAttribute");
const ProductAttributeMapping = require("../../models/ProductAttributeMapping");
const ProductAttributeValueMapping = require("../../models/ProductAttributeValueMapping");




const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addProductSpecificationAttribute = async (req, res) => {
    try {
        const { productId, specificationAttributeType, productAttributeMappingId, productAttributeValueMappingId, specificationAttributeGroupId, specificationAttributeId, specificationAttributeOptionId, specificationAttributeValue, showOnProductPage, order } = req.body;

        const newspecificationAttribute = await ProductSpecificationAttribute.createNew({
            productId,
            specificationAttributeType,
            productAttributeMappingId,
            productAttributeValueMappingId,
            specificationAttributeGroupId,
            specificationAttributeId,
            specificationAttributeOptionId,
            specificationAttributeValue,
            // allowFiltering,
            showOnProductPage,
            order,
            createdBy: req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newspecificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllProductSpecificationAttribute = async (req, res) => {
    try {
        const { page = 1, limit, productId, productAttributeMappingId,productAttributeValueMappingId,specificationAttributeGroupId } = req.query;

        if (!productId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }

        const query = {
            productId,
            ...(productAttributeMappingId ? { productAttributeMappingId } : {}),
            ...(productAttributeValueMappingId ? { productAttributeValueMappingId } : {}),
            ...(specificationAttributeGroupId ? { specificationAttributeGroupId } : {}),


        };

        const skip = (page - 1) * limit;

        const totalRecords = await ProductSpecificationAttribute.countDocuments(query);

        const productSpecAttributes = await ProductSpecificationAttribute.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        }); // Use lean() to return plain JavaScript objects

        const specAttributeIds = productSpecAttributes
            .map(attr => attr.specificationAttributeId)
            .filter(id => id);

        const specAttributes = await SpecificationAttribute.find({ _id: { $in: specAttributeIds } })
            .select('_id specificationAttributeName')
            .lean();

        const specAttributeMap = specAttributes.reduce((acc, attr) => {
            acc[attr._id.toString()] = attr.specificationAttributeName;
            return acc;
        }, {});

        const productAttributeMappingIds = productSpecAttributes
            .map(attr => attr.productAttributeMappingId)
            .filter(id => id);

        const productAttributes = await ProductAttributeMapping.find({ _id: { $in: productAttributeMappingIds } })
            .populate({
                path: 'productAttributeId',
                select: 'productAttributeName'
            })
            .select('_id productAttributeId')
            .lean();

        const productAttributeMap = productAttributes.reduce((acc, attr) => {
            acc[attr._id.toString()] = attr.productAttributeId?.productAttributeName || null;
            return acc;
        }, {});

        const productAttributeValueMappingIds = productSpecAttributes
        .map(attr => attr.productAttributeValueMappingId)
        .filter(id => id);

        const attributeValueMappings = await ProductAttributeValueMapping.find({
            _id: { $in: productAttributeValueMappingIds }
        }).select('_id name').lean();

        const attributeValueMap = attributeValueMappings.reduce((acc, attr) => {
            acc[attr._id.toString()] = attr.name;
            return acc;
        }, {});
        
        


        const result = productSpecAttributes.map(attr => ({
            ...attr,
            specificationAttributeName: specAttributeMap[attr.specificationAttributeId?.toString()] || null,
            productAttributeName: productAttributeMap[attr.productAttributeMappingId?.toString()] || null,
            predefinedValues: attributeValueMap[attr.productAttributeMappingId?.toString()] || [],
            productAttributeValueName: attributeValueMap[attr.productAttributeValueMappingId?.toString()] || null,
        }));

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            productSpecificationAttributes: result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




exports.getProductSpecificationAttributeById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const specificationAttribute = await ProductSpecificationAttribute.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', specificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update
exports.updateProductSpecificationAttribute = async (req, res) => {
    try {
        const { id, productId, specificationAttributeType, productAttributeMappingId, productAttributeValueMappingId, specificationAttributeGroupId, specificationAttributeId, specificationAttributeOptionId, specificationAttributeValue, showOnProductPage, order } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }


        const updated = await ProductSpecificationAttribute.updateById(id, { productId, specificationAttributeType, productAttributeMappingId, productAttributeValueMappingId, specificationAttributeGroupId, specificationAttributeId, specificationAttributeOptionId, specificationAttributeValue, showOnProductPage, order, updatedBy: req.user.id, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};

exports.ProductSpecificationAttributeActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        const updated = await ProductSpecificationAttribute.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};