const SpecificationAttribute = require("../../models/SpecificationAttribute");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addSpecificationAttribute= async (req, res) => {
    try {
        const { specificationAttributeName,specificationAttributeGroupId, order} = req.body;

        const existingData = await SpecificationAttribute.findOne({ specificationAttributeName,specificationAttributeGroupId });
        if (existingData) {
          return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newspecificationAttribute = await SpecificationAttribute.createNew({
            specificationAttributeName,
            specificationAttributeGroupId,
            order
          });
        responseHandler.successResponse(res,'AddSuccess', newspecificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.getAllSpecificationAttribute = async (req, res) => {
    try {
        const { page = 1, limit, specificationAttributeGroupId } = req.query;

        // Check if specificationAttributeGroupId is null, and adjust the query accordingly
        const query = specificationAttributeGroupId === 'null' 
            ? { specificationAttributeGroupId: null }
            : { specificationAttributeGroupId };

        const skip = (page - 1) * limit;

        const totalRecords = await SpecificationAttribute.countDocuments(query);

        const specificationAttributes = await SpecificationAttribute.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            specificationAttributes,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getActiveSpecificationAttribute = async (req, res) => {
    try {
        const {specificationAttributeGroupId} = req.query;

                // Check if specificationAttributeGroupId is null, and adjust the query accordingly
                const query = specificationAttributeGroupId === 'null' 
                ? { specificationAttributeGroupId: null ,isDeleted:false,status:1}
                : { specificationAttributeGroupId ,isDeleted:false,status:1};

        // const query = {specificationAttributeGroupId,isDeleted:false,status:1};

        const result = await SpecificationAttribute.getData({
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




exports.getSpecificationAttributeById = async (req, res) => {
    try {
        const { id } = req.params;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }

        const specificationAttribute = await SpecificationAttribute.getById(id);

        responseHandler.successResponse(res,'GetDataByIdSuccess', specificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateSpecificationAttribute = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await SpecificationAttribute.updateById( id , { ...updates, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.SpecificationAttributeMultiActiveDeActive = async (req, res) => {
    try {
      const { ids, isDeleted } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return responseHandler.errorResponse(res, "InvalidRequest");
      }

      const updateResult = await SpecificationAttribute.ActiveDeActiveMultiple(ids, isDeleted);
  
      if (updateResult.nModified === 0) {
        return responseHandler.errorResponse(res, "NotFound");
      }
      const updatedData = await SpecificationAttribute.find(
        { _id: { $in: ids } },
        { specificationAttributeName: 1, isDeleted: 1 } 
      );
  
      return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
    } catch (error) {
      return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };