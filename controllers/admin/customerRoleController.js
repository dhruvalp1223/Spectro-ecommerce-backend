const CustomerRole = require("../../models/CustomerRole");
const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addCustomerRole= async (req, res) => {
    try {
        const { customerRoleName,active,freeShipping,taxExempt,overRideDefaultTaxDisplayType,defaultTaxDisplayType,enablePasswordLifeline,purchasedWithProductId,isSystemRole,systemName } = req.body;

        const newData = await CustomerRole.createNew({
            customerRoleName,
            active,
            freeShipping,
            taxExempt,
            overRideDefaultTaxDisplayType,
            defaultTaxDisplayType,
            enablePasswordLifeline,
            purchasedWithProductId,
            isSystemRole,
            systemName,
            createdBy:req.user.id
          });
        responseHandler.successResponse(res,'AddSuccess', newData);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};


exports.getAllCustomerRole = async (req, res) => {
    try {
        const { page = 1, limit,status = 1} = req.query;

        const query = {status};

        const skip = (page - 1) * limit;

        const totalRecords = await CustomerRole.countDocuments(query);

        const result = await CustomerRole.getAll({
            limit: Number(limit),
            skip,
            sort: { createdAt: -1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            customerRoles:result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getCustomerRoleById = async (req, res) => {
    try {
        const { id } = req.params;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }

        const specificationAttribute = await CustomerRole.getById(id);

        responseHandler.successResponse(res,'GetDataByIdSuccess', specificationAttribute);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateCustomerRole = async (req, res) => {
    try {
        const { id, customerRoleName,
            active,
            freeShipping,
            taxExempt,
            overRideDefaultTaxDisplayType,
            defaultTaxDisplayType,
            enablePasswordLifeline,
            purchasedWithProductId,
            isSystemRole,
            systemName
         } = req.body;
        if(!id){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await CustomerRole.updateById( id , { customerRoleName,
            active,
            freeShipping,
            taxExempt,
            overRideDefaultTaxDisplayType,
            defaultTaxDisplayType,
            enablePasswordLifeline,
            purchasedWithProductId,
            isSystemRole,
            systemName, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};

exports.getActiveCustomerRole = async (req, res) => {
    try {
      const query = { isDeleted: false, status: 1 };
  
      const result = await CustomerRole.getData({
        sort: { createdAt: -1 },
        query,
      });
  
      responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };

exports.CustomerRoleActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      if (!id ) {
        responseHandler.errorResponse(res, 'InvalidRequest')
    }
      const updated = await CustomerRole.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};