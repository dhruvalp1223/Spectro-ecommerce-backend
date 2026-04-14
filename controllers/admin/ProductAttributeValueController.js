const PredefinedProductAttribute = require("../../models/ProductAttributeValue");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addPredefinedProductAttribute = async (req, res) => {
    try {
        const { predefinedProductAttributeName, productAttributeId, priceAdjustment,priceAdjustmentUsePercentage,weightAdjustment,cost,isPreSelected,order} = req.body;

        const existing = await PredefinedProductAttribute.findOne({ predefinedProductAttributeName });
        if (existing) {
          return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await PredefinedProductAttribute.createNew({
            predefinedProductAttributeName,
            productAttributeId,
            priceAdjustment,
            priceAdjustmentUsePercentage,
            weightAdjustment,
            cost,
            isPreSelected,
            order,
            createdBy:req.user.id
          });
        responseHandler.successResponse(res,'PredefinedProductAttributeAddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.getAllPredefinedProductAttribute = async (req, res) => {
  try {
    const { page = 1, limit, productAttributeId } = req.query;

    // Validate productAttributeId
    if (!productAttributeId) {
      return responseHandler.errorResponse(res, "RequiredField");
    }

    // Build the query object
    const query = {
      productAttributeId
    };

    // Options for pagination and sorting
    const options = {
      limit: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
      sort: { order: 1 },
      query, // Pass the query inside the options
    };

    // Fetch total records and paginated data
    const totalRecords = await PredefinedProductAttribute.countDocuments(query);
    const predefinedProductAttributes = await PredefinedProductAttribute.getAll(options);

    // Send response
    responseHandler.successResponse(res, "PredefinedProductAttributeGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / Number(limit)),
      predefinedProductAttributes,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

  


exports.getPredefinedProductAttributeById = async (req, res) => {
    try {
        const { id } = req.params;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }
 
        // Call the common function with the id and res object
        const result = await PredefinedProductAttribute.getById(id);

        responseHandler.successResponse(res,'PredefinedProductAttributeGetDataByIdSuccess', result);
    } catch (error) {
        // Handle any unexpected errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updatePredefinedProductAttribute = async (req, res) => {
    try {
        const { id, predefinedProductAttributeName, productAttributeId, priceAdjustment,priceAdjustmentUsePercentage,weightAdjustment,cost,isPreSelected,order } = req.body;
        
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }
        const updated = await PredefinedProductAttribute.updateById( id ,  { predefinedProductAttributeName, productAttributeId, priceAdjustment,priceAdjustmentUsePercentage,weightAdjustment,cost,isPreSelected,order,updatedBy:req.user.id,updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'PredefinedProductAttributeNotFound')
        }
        responseHandler.successResponse(res,'PredefinedProductAttributeUpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.PredefinedProductAttributeActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body; 
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }
        const updated = await PredefinedProductAttribute.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };