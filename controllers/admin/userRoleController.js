const AdminUser = require("../../models/AdminUser");
const { sendEmail ,sendWelcomeEmail} = require("../../utils/mailer");
const responseHandler = require("../../utils/responseHandler");
const { generateRandomPassword } = require("../../utils/passwordUtils");
const RoleMaster = require('../../models/RoleMaster')
const Config = require('../../config/config')


// Add User
exports.addUser = async (req, res) => {
  try {
    const {
      firstName,
      employeeNumber,
      middleName,
      lastName,
      email,
      gender,
      contact,
      dob,
      bloodGroup,
      permanentAddress,
      currentAddress,
      roleId
    } = req.body;


    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return responseHandler.errorResponse(res, "InvalidEmail");
    }

    // Check if email is already in use
    const existingUser = await AdminUser.findOne({ email });
    if (existingUser) {

      return responseHandler.errorResponse(res, "AlreadyExist");
    }

    // Generate a random password for the user
    const randomPassword = generateRandomPassword();

    const profileImage = req.file ? req.file.originalname : null;
    const newUser = await AdminUser.createNew({
      profileImage,
      employeeNumber,
      firstName,
      middleName,
      lastName,
      email,
      contact,
      gender,
      dob,
      bloodGroup,
      permanentAddress,
      currentAddress,
      roleId,
      pwd: randomPassword,
      createdBy: req.user.id
    });


    // Send welcome email with the random password
    // await sendEmail(
    //   email,
    //   "Welcome to the Platform",
    //   `Hello ${firstName},\n\nYour account has been created. Your temporary password is: ${randomPassword}\n\nPlease update your password after logging in.`
    // );

    await sendWelcomeEmail(email,firstName,randomPassword)

    responseHandler.successResponse(res, "UserAddSuccess", newUser);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};



exports.updateUser = async (req, res) => {
  try {
    const { id } = req.body;
    const updates = req.body;

    const userrole = await AdminUser.getById(id);

    if (!userrole) {
      return responseHandler.errorResponse(res, 'UserNotFound');
    }

    let updatedProfileImage = null;
    if (updates.profileImage && updates.profileImage !== "null" && updates.profileImage !== "") {
      updatedProfileImage = userrole.profileImage;
    } else if (req.file) {
      updatedProfileImage = req.file.originalname;
    }
    else {
      updatedProfileImage = null;
    }

    // Set employeeNumber to 0 if it's null, "null", or empty
    let updatedEmployeeNumber = 0; // Default value
    if (updates.employeeNumber !== undefined && updates.employeeNumber !== null && updates.employeeNumber !== "null" && updates.employeeNumber !== "") {
      const parsedEmployeeNumber = Number(updates.employeeNumber);
      if (!isNaN(parsedEmployeeNumber)) {
        updatedEmployeeNumber = parsedEmployeeNumber;
      }
    }

    // Do not allow password updates through this API
    if (updates.pwd) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const updatedCountry = await AdminUser.updateById(id, { ...updates,employeeNumber: updatedEmployeeNumber, profileImage: updatedProfileImage, updatedBy: req.user.id });
    responseHandler.successResponse(res, "UserUpdateSuccess", updatedCountry);
  } catch (error) {
    responseHandler.errorResponse(res, 'InternalServerError', error.message);
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const query = {};
    const skip = (page - 1) * limit;

    const totalRecords = await AdminUser.countDocuments(query);

    const users = await AdminUser.find(query, "-pwd -__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const roles = await RoleMaster.find({}, "roleName");

    const usersWithRolesAndImages = users.map((user) => {
      const role = roles.find(
        (r) => r._id && r._id.toString() === (user.roleId ? user.roleId.toString() : "")
      );

      return {
        ...user.toObject(),
        roleName: role ? role.roleName : null,
        profileImage: user.profileImage
          ? `profileImages/${user.profileImage}` // Build full URL for profileImage
          : null,
      };
    });

    responseHandler.successResponse(res, "UserGetAllDataSuccess", {
      users: usersWithRolesAndImages,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};




exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch user data by ID
    const user = await AdminUser.getById(id);

    // Check if the user exists
    if (!user) {
      return responseHandler.errorResponse(res, "UserNotFound");
    }

    const userWithFullPath = {
      ...user.toObject(),
      profileImage: user.profileImage
        ? `profileImages/${user.profileImage}`
        : null,
    };

    responseHandler.successResponse(res, "UserGetDataByIdSuccess", userWithFullPath);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getUserByRoleId = async (req, res) => {
  try {
    const { roleId } = req.params;

    // Fetch users with the specified roleId
    const users = await AdminUser.find({ roleId: roleId,isDeleted:false }).select("_id firstName lastName email contact roleId");

    // if (!users || users.length === 0) {
    //   // Handle case where no users are found
    //   return responseHandler.errorResponse(res, "UserNotFound");
    // }

    // Transform the user data into the desired format
    const data = users.map(user => ({
      _id: user._id,
      userName: `${user.firstName} ${user.lastName}`
    }));

    // Send the transformed data in the response
    responseHandler.successResponse(res, "Success", data);

  } catch (error) {
    // Handle any unexpected errors
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.changePasswordByAdmin = async (req, res) => {
    try {
        const { id, newPassword } = req.body;

        // Validate the input data
        if (!id || !newPassword) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }
        // Find the customer by ID
        const user = await AdminUser.findById(id);

        if (!user) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        user.pwd = newPassword;
        user.updatedAt = Date.now();

        const updatedUser = await user.save();

        responseHandler.successResponse(res, 'PasswordChangeSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await AdminUser.findByIdAndUpdate(id, { isDeleted: true, updatedAt: Date.now() }, { new: true });
    if (!deletedUser) {
      responseHandler.errorResponse(res, "UserNotFound");
    } else {
      responseHandler.successResponse(res, "UserDeleteSuccess", deletedUser);
    }
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.UserActiveDeActive = async (req, res) => {
  try {
    const { id, isDeleted } = req.body;
    const updatedUser = await AdminUser.ActiveDeActive(id, isDeleted);
    responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
    // Handle any errors
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
