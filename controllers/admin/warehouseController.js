const Warehouse = require("../../models/Warehouses");
const responseHandler = require("../../utils/responseHandler");

exports.addWarehouse = async (req, res) => {
    try {
        const { warehouseName, firstName, lastName, email, companyName, countryId, stateId, region, cityName, address1, address2, zipCode,phoneNumber,faxNumber,adminComment } = req.body;

        const existingData = await Warehouse.findOne({ warehouseName });
        if (existingData) {
            return responseHandler.errorResponse(res, "AlreadyExist");
        }

        const newdata = await Warehouse.createNew({
            warehouseName, firstName, lastName, email, companyName, countryId, stateId, region, cityName, address1, address2, zipCode,phoneNumber,faxNumber,adminComment,createdBy:req.user.id
        });
        responseHandler.successResponse(res, 'AddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllWarehouse = async (req, res) => {
    try {
        const { page = 1, limit, warehouseName ,status = 1} = req.query;

        const query = { status }; // Default query with status filter
        if (warehouseName) query.warehouseName = { $regex: warehouseName, $options: "i" };
    

        const skip = (page - 1) * limit;

        const totalRecords = await Warehouse.countDocuments(query);

        const Warehouses = await Warehouse.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query:query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            Warehouses,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getWarehouseById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const getData = await Warehouse.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', getData);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateWarehouse = async (req, res) => {
    try {
        const { id, warehouseName, firstName, lastName, email, companyName, countryId, stateId, region, cityName, address1, address2, zipCode,phoneNumber,faxNumber,adminComment} = req.body;

        if (!id) {
            return responseHandler.errorResponse(res, 'RequiredField')
        }

        const updated = await Warehouse.updateById(id, { warehouseName, firstName, lastName, email, companyName, countryId, stateId, region, cityName, address1, address2, zipCode,phoneNumber,faxNumber,adminComment,updatedBy:req.user.id,updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};

exports.getActiveWarehouse = async (req, res) => {
    try {
      const query = { isDeleted: false, status: 1 };
  
      const result = await Warehouse.getData({
        sort: { order: 1 },
        query,
      });
  
      responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };


exports.WarehouseActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await Warehouse.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};