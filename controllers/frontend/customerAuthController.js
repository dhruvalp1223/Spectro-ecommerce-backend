const Customer = require("../../models/Customer");
const OtpMaster = require("../../models/OtpMaster");
const { generateCustomerToken } = require("../../utils/jwt");
const responseHandler = require("../../utils/responseHandler");
const CustomerRole = require("../../models/CustomerRole"); // Import the CustomerRole model
const {sendOTPEmail} = require('../../utils/mailer');
const bcrypt = require("bcryptjs");
const NewsLetter = require("../../models/NewsLetter");

exports.register = async (req, res) => {
    try {
        const { firstName, lastName,contact, gender, dob, companyName,newsletter, email, pwd, confirmpwd } = req.body;

        // Check if password and confirm password match
        if (pwd !== confirmpwd) {
            return responseHandler.errorResponse(res, "PasswordMismatch");
        }

        const existingUser = await Customer.findOne({ email });
        if (existingUser) {
            return responseHandler.errorResponse(res, "EmailAlreadyExist");
        }
 
        // const registeredRole = await CustomerRole.findOne({ customerRoleName: "Registered" });
        // if (!registeredRole) {
        //     return responseHandler.errorResponse(res, "RoleNotFound");
        // }

        // Create and save the user
        const user = new Customer({
            firstName,
            lastName,
            gender,
            dob,
            contact,
            companyName,
            email,
            pwd,
            // customerRoleId: [registeredRole._id], // Assigning the Registered role
        });
        await user.save();

        const wantsNewsletter = newsletter === 'true' || newsletter === true;

        if (wantsNewsletter) {
            await NewsLetter.create({ email });
        }

        // Generate a token
        const token = generateCustomerToken(user);

        // Remove sensitive fields before sending response
        const sanitizedUser = {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            // customerRoleId: user.customerRoleId,
        };

        // Send success response
        responseHandler.successResponse(res, "UserRegistrationSuccess", {
            user: sanitizedUser,
            token,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return responseHandler.errorResponse(res, "InvalidEmail", error.message);
        }
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.login = async (req, res) => {
    try {
        const { email, pwd } = req.body;

        // Find the user by email
        const user = await Customer.findOne({ email });
        if (!user || !(await user.comparePassword(pwd))) {
            return responseHandler.errorResponse(res, "InvalidCredential");
        }

        // Generate a token
        const token = generateCustomerToken(user);

        // Sanitize user data before sending
        const sanitizedUser = {
            _id: user._id,
            firstName: user.firstName,
            email: user.email,
            // customerRoleId: user.customerRoleId,
        };

        responseHandler.successResponse(res, "LoginSuccess", { user: sanitizedUser, token });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




exports.forgotPassword = async (req, res) => {
    try {
      const { email } = req.body;
  
      // Check if user exists
      const user = await Customer.findOne({ email });
      if (!user) {
        return responseHandler.errorResponse(res, 'NotFound');
      }

      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpires = Date.now() + 5 * 60 * 1000; // OTP expires in 5 minutes

      await OtpMaster.findOneAndUpdate(
        { email },
        { otp, expires: otpExpires, activity: 2 },
        { upsert: true, new: true }
      );
  
      await sendOTPEmail(email, otp);
      responseHandler.successResponse(res, "Success","ForgotPassword");
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };

  exports.verifyPasswordResetOTP = async (req, res) => {
    try {
      const { email, otp } = req.body;

      const otpEntry = await OtpMaster.findOne({ email, activity: 2 });
      if (!otpEntry || otpEntry.otp.toString().trim() !== otp.toString().trim()) {
        return responseHandler.errorResponse(res, "InvalidOtp");
    }
  
      if (otpEntry.expires < Date.now()) {
        return responseHandler.errorResponse(res, 'OtpExpired');
      }
  
      // Proceed to allow password reset
      responseHandler.successResponse(res, "Success",{message: 'OTP verified. You can reset your password.'});
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };

  
  // Reset Password
  exports.resetPassword = async (req, res) => {
    try {
      const { email, newPassword, confirmPassword } = req.body;
  
      if (newPassword !== confirmPassword) {
        return responseHandler.errorResponse(res, "PasswordMismatch");

      }
  
      const user = await Customer.findOne({ email });
      if (!user) {
        return responseHandler.errorResponse(res, 'NotFound');
      }
      user.pwd = newPassword;
      await user.save();
  
      await OtpMaster.deleteOne({ email, activity: 2 });

      responseHandler.successResponse(res, "Success",{message: 'Password reset successfully.'});
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };
  
  exports.forgotresendOTP = async (req, res) => {
    try {
      const { email } = req.body;
      const otpEntry = await OtpMaster.findOne({ email, activity: 2 });
  
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpires = Date.now() + 2 * 60 * 1000;
  
      if (otpEntry) {
        otpEntry.otp = otp;
        otpEntry.expires = otpExpires;
        await otpEntry.save();
      } else {
        await OtpMaster.create({ email, otp, expires: otpExpires, activity: 2 });
      }
  
      const user = await Customer.findOne({ email });
      if (!user) {
        return responseHandler.errorResponse(res, 'NotFound');
      }
  
      await sendOTPEmail(user.email, otp);
      
      responseHandler.successResponse(res, "Success",{message: 'New OTP sent.'});
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };