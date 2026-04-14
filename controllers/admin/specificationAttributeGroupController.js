const SpecificationAttributeGroup = require("../../models/SpecificationAttributeGroup");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addSpecificationAttributeGroup= async (req, res) => {
    try {
        const { specificationAttributeGroupName, order} = req.body;

        const existingData = await SpecificationAttributeGroup.findOne({ specificationAttributeGroupName });
        if (existingData) {
          return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newspecificationAttributeGroup = await SpecificationAttributeGroup.createNew({
            specificationAttributeGroupName,
            order
          });
        responseHandler.successResponse(res,'SpecificationAttributeGroupAddSuccess', newspecificationAttributeGroup);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.getAllSpecificationAttributeGroup = async (req, res) => {
    try {
        const { page = 1, limit} = req.query;

        const query = {};

        const skip = (page - 1) * limit;

        const totalRecords = await SpecificationAttributeGroup.countDocuments(query);

        const specificationAttributeGroups = await SpecificationAttributeGroup.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "SpecificationAttributeGroupGetAllDataSuccess", {
            specificationAttributeGroups,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getActiveSpecificationAttributeGroup = async (req, res) => {
    try {

        const query = {isDeleted:false,status:1};

        const result = await SpecificationAttributeGroup.getData({
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getSpecificationAttributeGroupById = async (req, res) => {
    try {
        const { id } = req.params;
        const specificationAttributeGroup = await SpecificationAttributeGroup.getById(id);

        responseHandler.successResponse(res,'SpecificationAttributeGroupGetDataByIdSuccess', specificationAttributeGroup);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateSpecificationAttributeGroup = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;

        const updatedManufacturer = await SpecificationAttributeGroup.updateById( id , { ...updates, updatedAt: Date.now() });

        if (!updatedManufacturer) {
           return responseHandler.errorResponse(res,'SpecificationAttributeGroupNotFound')
        }

        responseHandler.successResponse(res,'SpecificationAttributeGroupUpdateSuccess', updatedManufacturer);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.SpecificationAttributeGroupActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;  
        const updatedCurrency = await SpecificationAttributeGroup.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };