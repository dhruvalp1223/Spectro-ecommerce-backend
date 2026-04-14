const Customer = require("../../models/Customer");
const CustomerRole = require("../../models/CustomerRole");
const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addCustomer = async (req, res) => {
    try {
        const { email, pwd, firstName, lastName, gender, dob, contact, companyName } = req.body;

        const newData = await Customer.createNew({
            email,
            pwd,
            firstName,
            lastName,
            gender,
            dob,
            contact,
            companyName,
        });
        responseHandler.successResponse(res, 'AddSuccess', newData);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


// exports.getAllCustomer = async (req, res) => {
//     try {
//         const {
//             page = 1,
//             limit,
//             status = 1,
//             email = "",
//             firstName = "",
//             lastName = "",
//             dob = "",
//             registrationDateFrom = "",
//             registrationDateTo = "",
//             lastActivityFrom = "",
//             lastActivityTo = "",
//             companyName = "",
//             ipAddress = "",
//         } = req.query;


//         const query = { status };
//         if (email) query.email = { $regex: email, $options: "i" };
//         if (firstName) query.firstName = { $regex: firstName, $options: "i" };
//         if (lastName) query.lastName = { $regex: lastName, $options: "i" };
//         if (dob) query.dob = new Date(dob);
//         if (companyName) query.companyName = { $regex: companyName, $options: "i" };

//         if (registrationDateFrom || registrationDateTo) {
//             query.createdAt = {};
//             if (registrationDateFrom) query.createdAt.$gte = new Date(registrationDateFrom);
//             if (registrationDateTo) query.createdAt.$lte = new Date(registrationDateTo);
//         }

//         if (lastActivityFrom || lastActivityTo) {
//             query.lastActivity = {};
//             if (lastActivityFrom) query.lastActivity.$gte = new Date(lastActivityFrom);
//             if (lastActivityTo) query.lastActivity.$lte = new Date(lastActivityTo);
//         }

//         // 🔹 Fix customerRoles Handling
//         let roleIds = [];
//         if (customerRoles) {
//             if (Array.isArray(customerRoles)) {
//                 roleIds = customerRoles;
//             } else {
//                 roleIds = [customerRoles]; // Convert single value to an array
//             }
//         }

//         if (roleIds.length > 0) {
//             query.customerRoleId = { $in: roleIds };  // Ensure `$in` is used correctly
//         }

//         const skip = (page - 1) * limit;
//         const customers = await Customer.getAll({
//             limit: Number(limit),
//             skip: skip,
//             query: query,
//             sort: { createdAt: -1 }
//         });


//         const customerIds = customers.map(customer => customer.customerRoleId).flat().filter(Boolean);
//         const customerRoleNames = await CustomerRole.find({ _id: { $in: customerIds } });

//         const roleNamesMap = (customerRoleNames || []).reduce((map, role) => {
//             map[role._id.toString()] = role.customerRoleName;
//             return map;
//         }, {});

//         const customersWithRoles = customers.map(customer => {
//             const roleIds = Array.isArray(customer.customerRoleId) ? customer.customerRoleId : [];
//             const roleNames = roleIds.map(roleId => roleNamesMap[roleId?.toString()] || null);
//             return { ...customer.toObject(), customerRoleNames: roleNames };
//         });

//         const totalRecords = await Customer.countDocuments(query);

//         responseHandler.successResponse(res, "GetAllDataSuccess", {
//             customers: customersWithRoles,
//             totalRecords,
//             currentPage: Number(page),
//             totalPages: Math.ceil(totalRecords / limit),
//         });
//     } catch (error) {
//         responseHandler.errorResponse(res, "InternalServerError", error.message);
//     }
// };

exports.getAllCustomer = async (req, res) => {
    try {
        const {
            page = 1,
            limit,
            status = 1,
            email = "",
            firstName = "",
            lastName = "",
            dob = "",
            companyName = "",
        } = req.query;


        const query = { status };
        if (email) query.email = { $regex: email, $options: "i" };
        if (firstName) query.firstName = { $regex: firstName, $options: "i" };
        if (lastName) query.lastName = { $regex: lastName, $options: "i" };
        if (dob) query.dob = new Date(dob);
        if (companyName) query.companyName = { $regex: companyName, $options: "i" };

        const skip = (page - 1) * limit;
        const customers = await Customer.getAll({
            limit: Number(limit),
            skip: skip,
            query: query,
            sort: { createdAt: -1 }
        });


        const customersData = customers.map(customer => {
            return { ...customer.toObject()};
        });

        const totalRecords = await Customer.countDocuments(query);

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            customers: customersData,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getCustomerById = async (req, res) => {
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


// Update Language
exports.updateCustomer = async (req, res) => {
    try {
        const { id, email,
            firstName,
            lastName,
            gender,
            dob,
            companyName,
            contact } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const updated = await Customer.updateById(id, {
            email,
            firstName,
            lastName,
            gender,
            dob,
            companyName,
            contact,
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


// Update Password
exports.updatePasswordByAdmin = async (req, res) => {
    try {
        const { id, newPassword } = req.body;

        // Validate the input data
        if (!id || !newPassword) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }
        // Find the customer by ID
        const customer = await Customer.findById(id);

        if (!customer) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        customer.pwd = newPassword;
        customer.updatedAt = Date.now();

        const updatedCustomer = await customer.save();

        responseHandler.successResponse(res, 'PasswordChangeSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.CustomerMultiActiveDeActive = async (req, res) => {
    try {
        const { ids, isDeleted } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return responseHandler.errorResponse(res, "InvalidRequest");
        }

        const updateResult = await Customer.ActiveDeActiveMultiple(ids, isDeleted);

        if (updateResult.nModified === 0) {
            return responseHandler.errorResponse(res, "NotFound");
        }
        const updatedData = await Customer.find(
            { _id: { $in: ids } },
            { isDeleted: 1 }
        );

        return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
    } catch (error) {
        return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

