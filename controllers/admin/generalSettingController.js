const GeneralSetting = require('../../models/GeneralSetting');
const responseHandler = require('../../utils/responseHandler');

// Fetch all settings
exports.getGeneralSetting = async (req, res) => {
    try {
        const query = {};
        
        const setting = await GeneralSetting.getSingleGeneralSetting(query);

        responseHandler.successResponse(res, 'GeneralSettingGetSuccess', setting.TOJSON()); // Use `toJSON` to transform data

    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


// Create or update setting
exports.createOrUpdateGeneralSetting = async (req, res) => {
    try {
        const data = { ...req.body };

        const currentSettings = await GeneralSetting.findOne(); // Adjust if needed
        if (req.files) {
            if (req.files.storeLogo) {
                data.storeLogo = req.files.storeLogo[0].originalname;
            } else {
                data.storeLogo = (data.storeLogo && data.storeLogo !== "null") ? currentSettings?.storeLogo : null;
            }

            if (req.files.pdfLogo) {
                data.pdfLogo = req.files.pdfLogo[0].originalname;
            } else {
                data.pdfLogo = (data.pdfLogo && data.pdfLogo !== "null") ? currentSettings?.pdfLogo : null;
            }

            if (req.files.faviconIcon) {
                data.faviconIcon = req.files.faviconIcon[0].originalname;
            } else {
                data.faviconIcon = (data.faviconIcon && data.faviconIcon !== "null") ? currentSettings?.faviconIcon : null;
            }

            if (req.files.footerLogo) {
                data.footerLogo = req.files.footerLogo[0].originalname;
            } else {
                data.footerLogo = (data.footerLogo && data.footerLogo !== "null") ? currentSettings?.footerLogo : null;
            }
        }

        // Save or update the general settings
        const setting = await GeneralSetting.createOrUpdateGeneralSetting(data);

        // Respond with success
        responseHandler.successResponse(res, 'GeneralSettingAddandUpdateSuccess', setting.toJSON());
    } catch (error) {
        // Handle errors
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};
