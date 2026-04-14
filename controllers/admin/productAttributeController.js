const ProductAttribute = require("../../models/ProductAttribute");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addProductAttribute = async (req, res) => {
    try {
        const { productAttributeName, description } = req.body;

        const existing = await ProductAttribute.findOne({ productAttributeName });
        if (existing) {
          return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await ProductAttribute.createNew({
            productAttributeName,
            description,
            createdBy:req.user.id
          });
        responseHandler.successResponse(res,'ProductAttributeAddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.getAllProductAttribute = async (req, res) => {
    try {
        const { page = 1, limit } = req.query;

        // Construct the query
        const query = {};
        const skip = (page - 1) * limit;

        const totalRecords = await ProductAttribute.countDocuments(query);

        const productAttributes = await ProductAttribute.getAll({
            limit: Number(limit),
            skip,
            sort: { createdAt: -1 }, 
            query, 
        });

        // Respond with success
        responseHandler.successResponse(res, "ProductAttributeGetAllDataSuccess", {
            productAttributes,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getProductAttributeById = async (req, res) => {
    try {
        const { id } = req.params;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }
 
        // Call the common function with the id and res object
        const result = await ProductAttribute.getById(id);

        responseHandler.successResponse(res,'ProductAttributeGetDataByIdSuccess', result);
    } catch (error) {
        // Handle any unexpected errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateProductAttribute = async (req, res) => {
    try {
        const { id,productAttributeName,description } = req.body;
        
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }

        const updated = await ProductAttribute.updateById( id ,  {productAttributeName,description , updatedBy:req.user.id,updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'ProductAttributeNotFound')
        }

        responseHandler.successResponse(res,'ProductAttributeUpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.getActiveProductAttribute = async (req, res) => {
    try {
      const query = { isDeleted: false, status: 1 };
  
      const result = await ProductAttribute.getData({
        sort: { createdAt: -1 },
        query,
      });
  
      responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };

exports.ProductAttributeMultiActiveDeActive = async (req, res) => {
    try {
      const { ids, isDeleted } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return responseHandler.errorResponse(res, "InvalidRequest");
      }

      const updateResult = await ProductAttribute.ActiveDeActiveMultiple(ids, isDeleted);
  
      if (updateResult.nModified === 0) {
        return responseHandler.errorResponse(res, "ProductAttributeNotFound");
      }
      const updatedData = await ProductAttribute.find(
        { _id: { $in: ids } },
        { productAttributeName: 1, isDeleted: 1 } 
      );
  
      return responseHandler.successResponse(res, "ActiveDeactiveSuccess");
    } catch (error) {
      return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };