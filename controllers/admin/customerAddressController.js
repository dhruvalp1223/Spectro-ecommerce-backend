const CustomerAddress = require("../../models/CustomerAddress");
const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addCustomerAddress = async (req, res) => {
    try {
        const { customerId, firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;

        const createNew = await CustomerAddress.createNew({
            customerId,
            firstName,
            lastName,
            email,
            companyName,
            countryId,
            stateId,
            region,
            city,
            address1,
            address2,
            zipCode,
            phoneNumber,
            faxNumber
        });
        responseHandler.successResponse(res, 'AddSuccess', createNew);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllCustomerAddress = async (req, res) => {
    try {
        const { page = 1, limit, customerId ,status=1 } = req.query;

        const query = { customerId ,status};

        const skip = (page - 1) * limit;

        const totalRecords = await CustomerAddress.countDocuments(query);

        const result = await CustomerAddress.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            customerAddresses: result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getCustomerAddressById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await CustomerAddress.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateCustomerAddress = async (req, res) => {
    try {
        const { id, customerId, firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }


        const updated = await CustomerAddress.updateById(id, { customerId, firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};

exports.CustomerAddressActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await CustomerAddress.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};