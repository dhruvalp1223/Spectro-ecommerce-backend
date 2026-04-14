const ContactUs = require("../../models/ContactUs");
const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addContactUs = async (req, res) => {
    try {
        const { fullName,email,contact,subject,description} = req.body;

        const newdata = await ContactUs.createNew({
            fullName,email,contact,subject,description
        });
        responseHandler.successResponse(res, 'AddSuccess', newdata);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};
