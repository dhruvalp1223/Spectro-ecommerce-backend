const RoleMaster = require("../../models/RoleMaster");
const responseHandler = require("../../utils/responseHandler");



exports.getAllRoles = async (req, res) => {
  try {
    const { page = 1, limit,status = 1 } = req.query;
    const skip = (page - 1) * limit;

const query = {status}
    const roles = await RoleMaster.getAll({
      query,
      limit: Number(limit),
      skip,
    });

    // Fetch total records and resources using static method
    const totalRecords = await RoleMaster.countDocuments(query);
    responseHandler.successResponse(res, "CurrencyGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      roles,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get Role by ID
exports.getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await RoleMaster.findById(id, "-createdAt -__v -updatedAt");

    if (!role ) {
      return responseHandler.errorResponse(res, "RoleNotFound");
    }

    responseHandler.successResponse(res, "RoleGetDataByIdSuccess", role);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Add a new role
exports.addRole = async (req, res) => {
  try {
    const { roleName, description } = req.body;
    const newRole = await RoleMaster.createNew({
      roleName,
      description,
      createdBy:req.user.id
    });

    responseHandler.successResponse(res, "RoleAddSuccess", newRole);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update an existing role
exports.updateRole = async (req, res) => {
  try {
    const { id, roleName, description, status } = req.body;
    const updatedRole = await RoleMaster.updateById(
     id ,
      {
        roleName,
        description,
        status,
        updatedBy:req.user.id,
        updatedAt: Date.now(),
      }
    );

    if (!updatedRole) {
      return responseHandler.errorResponse(res, "RoleNotFound");
    }

    responseHandler.successResponse(res, "RoleUpdateSuccess", updatedRole);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Soft delete a role
// exports.deleteRole = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const deletedRole = await RoleMaster.softDeleteById(id);

//     if (!deletedRole) {
//       return responseHandler.errorResponse(res, "RoleNotFound");
//     }

//     responseHandler.successResponse(res, "RoleDeleteSuccess", deletedRole);
//   } catch (error) {
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };

exports.getActiveRoleMaster = async (req, res) => {
    try {
      const query = { isDeleted: false, status: 1 };
  
      const result = await RoleMaster.getData({
        sort: { createdAt: -1 },
        query,
      });
  
      responseHandler.successResponse(res, "GetAllDataSuccess", result);
    } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };

exports.RoleActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      const updatedRole = await RoleMaster.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
