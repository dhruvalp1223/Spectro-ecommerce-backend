const SpecificationAttributeOption = require("../../models/SpecificationAttributeOption");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addSpecificationAttributeOption= async (req, res) => {
    try {
        const { specificationAttributeOptionName,specificationAttributeId,SpecifyColor,rgbColor, order} = req.body;

        const existingData = await SpecificationAttributeOption.findOne({ specificationAttributeOptionName,specificationAttributeId });
        if (existingData) {
          return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newspecificationAttributeOption = await SpecificationAttributeOption.createNew({
            specificationAttributeOptionName,
            specificationAttributeId,
            SpecifyColor,
            rgbColor,
            order
          });
        responseHandler.successResponse(res,'AddSuccess', newspecificationAttributeOption);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};


exports.getAllSpecificationAttributeOption = async (req, res) => {
    try {
        const { page = 1, limit,specificationAttributeId} = req.query;

        const query = {specificationAttributeId};

        const skip = (page - 1) * limit;

        const totalRecords = await SpecificationAttributeOption.countDocuments(query);

        const specificationAttributeOptions = await SpecificationAttributeOption.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            specificationAttributeOptions,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getActiveSpecificationAttributeOption = async (req, res) => {
    try {
        const {specificationAttributeId} = req.query;

        const query = {specificationAttributeId,isDeleted:false,status:1};

        const result = await SpecificationAttributeOption.getData({
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getSpecificationAttributeOptionById = async (req, res) => {
    try {
        const { id } = req.params;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }

        const specificationAttributeOption = await SpecificationAttributeOption.getById(id);

        responseHandler.successResponse(res,'GetDataByIdSuccess', specificationAttributeOption);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateSpecificationAttributeOption = async (req, res) => {
    try {
        const { id,specificationAttributeOptionName,specificationAttributeId,SpecifyColor,rgbColor, order} = req.body;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await SpecificationAttributeOption.updateById( id , { specificationAttributeOptionName,specificationAttributeId,SpecifyColor,rgbColor, order, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.SpecificationAttributeOptionActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if(!id && !isDeleted){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }  
        const updatedCurrency = await SpecificationAttributeOption.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
}