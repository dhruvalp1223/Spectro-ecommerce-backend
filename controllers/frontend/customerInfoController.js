const Customer = require("../../models/Customer");
const CustomerAddress = require("../../models/CustomerAddress");
const bcrypt = require("bcryptjs");
const responseHandler = require("../../utils/responseHandler");
const Country = require("../../models/Country");
const State = require("../../models/State");



exports.getCustomerInfoById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await Customer.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update 
exports.updateCustomerInfo = async (req, res) => {
    try {
        const { id, email,
            firstName,
            lastName,
            gender,
            contact,
            dob,
            companyName } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const updated = await Customer.updateById(id, {
            email,
            firstName,
            lastName,
            gender,
            contact,
            dob,
            companyName,
            updatedAt: Date.now()
        });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.updatePassword = async (req, res) => {
    try {
        const { id, currentPassword, newPassword, confirmNewPassword } = req.body;

        if (!id || !currentPassword || !newPassword || !confirmNewPassword) {
            return responseHandler.errorResponse(res, "RequiredField");
        }


        if (newPassword !== confirmNewPassword) {
            return responseHandler.errorResponse(res, "PasswordMismatch");
        }

        // Fetch the user
        const user = await Customer.findById(id);
        if (!user) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Check if current password matches
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return responseHandler.errorResponse(res, "InvalidPassword");
        }

        user.pwd = newPassword;
        await user.save();

        responseHandler.successResponse(res, "UpdateSuccess", user);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Add 
exports.addAddress = async (req, res) => {
    try {
        const { customerId, firstName, lastName, email, companyName, countryId, stateId, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;

        const createNew = await CustomerAddress.createNew({
            customerId,
            firstName,
            lastName,
            email,
            companyName,
            countryId,
            stateId,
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



exports.getAllAddress = async (req, res) => {
    try {
        // const {specificationAttributeId} = req.query;
        const { customerId } = req.query;

        const query = {customerId,isDeleted:false,status:1};

        const result = await CustomerAddress.getData({
            sort: { createdAt: -1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getAddressById = async (req, res) => {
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


// Update 
exports.updateAddress = async (req, res) => {
    try {
        const { id, customerId, firstName, lastName, email, companyName, countryId, stateId, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }


        const updated = await CustomerAddress.updateById(id, { customerId, firstName, lastName, email, companyName, countryId, stateId, city, address1, address2, zipCode, phoneNumber, faxNumber, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


// Soft deleteAddress
exports.deleteAddress = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'BadRequest')
        }
        const result = await CustomerAddress.softDeleteById(id);
        responseHandler.successResponse(res, "Success");
    } catch (err) {
        responseHandler.errorResponse(res, 'InternalServerError', err.message);
    }
};

exports.getCountries = async (req, res) => {
    try {
        // const {specificationAttributeId} = req.query;

        const query = {isDeleted:false,status:1};

        const result = await Country.getData({
            sort: { order:1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getStatesByCountry = async (req, res) => {
    try {
        const {countryId} = req.query;
        if (!countryId) {
            return responseHandler.errorResponse(res, 'BadRequest')
        }
        const query = {countryId,isDeleted:false,status:1};

        const result = await State.getData({
            sort: { order:1 },
            query,
        });

        responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};