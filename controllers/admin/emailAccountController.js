const EmailAccount = require("../../models/EmailAccount");
const responseHandler = require("../../utils/responseHandler");

// Add Email Account
exports.addEmailAccount = async (req, res) => {
  try {
    const { emailAddress, userName,displayName, host, port, ssl } = req.body;

    const newEmailAccount = {
      emailAddress,
      displayName,
      userName,
      host,
      port,
      ssl,
      createdBy:req.user.id
    };

    const emailAccount = await EmailAccount.createNew(newEmailAccount);

    responseHandler.successResponse(res, "EmailAccountAddSuccess", emailAccount);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update Email Account
exports.updateEmailAccount = async (req, res) => {
  try {
    const { id,userName, isDefault, emailAddress, displayName, host, port, ssl } = req.body;

    // If isDefault is true, set all other accounts' isDefault to false
    if (isDefault) {
      await EmailAccount.updateMany({ isDefault: true, _id: { $ne: id } }, { $set: { isDefault: false } });
    }

    const updatedAccount = await EmailAccount.updateById(id, {
      userName,
      emailAddress,
      displayName,
      host,
      port,
      ssl,
      isDefault,
      updatedBy:req.user.id
    });

    responseHandler.successResponse(res, "EmailAccountUpdateSuccess", updatedAccount);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.SetIsDefault = async (req, res) => {
  try {
    const { id, isDefault } = req.body;

    if (isDefault) {
      // Set other records' PrimaryExchangeRateCurrency to false
      await EmailAccount.updateMany(
        { isDefault: true, _id: { $ne: id } },
        { $set: { isDefault: false } }
      );

      // Update the specified record
      const updated = await EmailAccount.findByIdAndUpdate(
        id,
        { isDefault: true },
        { new: true }
      );

      return responseHandler.successResponse(res, "Success", updated);
    } else {
      return responseHandler.errorResponse(
        res,
        "BadRequest"
      );
    }
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get All Email Accounts
exports.getAllEmailAccounts = async (req, res) => {
  try {
    const { page = 1, limit = 15, status = 1 } = req.query;
    const query = { status };
    const skip = (page - 1) * limit;

    const emailAccounts = await EmailAccount.getAll({
      query,
      limit: Number(limit),
      skip,
    });

    const totalRecords = await EmailAccount.countDocuments(query);

    responseHandler.successResponse(res, "EmailAccountGetAllDataSuccess", {
      emailAccounts,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get Email Account by ID
exports.getEmailAccountById = async (req, res) => {
  try {
    const { id } = req.params;

    const emailAccount = await EmailAccount.getById(id);

    responseHandler.successResponse(res, "EmailAccountGetDataByIdSuccess", emailAccount);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Soft Delete Email Account
// exports.deleteEmailAccount = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await EmailAccount.softDeleteById(id);

//     responseHandler.successResponse(res, "EmailAccountDeleteSuccess", result);
//   } catch (error) {
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };


exports.emailAccountActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      if (!id) {
        return responseHandler.errorResponse(res, 'InvalidRequest')
    }
      const updated = await EmailAccount.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update Password
exports.changeEmailAccountPassword = async (req, res) => {
  try {
    const { id, newPassword } = req.body;

    if (!id || !newPassword) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const emailAccount = await EmailAccount.findById(id);

    if (!emailAccount) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    emailAccount.password = newPassword;
    emailAccount.updatedAt = Date.now();
    emailAccount.markModified("password");

    await emailAccount.save();

    responseHandler.successResponse(res, "PasswordChangeSuccess");
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
