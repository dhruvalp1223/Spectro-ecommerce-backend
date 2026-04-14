const Language = require("../../models/Language");
const responseHandler = require("../../utils/responseHandler");

// Add Language
exports.addLanguage = async (req, res) => {
    try {
        const { languageName, languageCulture, seoCode,markAsDefault, flagImageName, rightToLeft, defaultCurrency, published, order } = req.body;

        if (markAsDefault) {
            await Language.updateMany({ markAsDefault: true, _id: { $ne: id } }, { $set: { markAsDefault: false } });
          }

        const newLanguage = await Language.createNew({
            languageName,
            languageCulture,
            seoCode,
            flagImageName,
            rightToLeft,
            defaultCurrency,
            published,
            order,
            createdBy:req.user.id
          });
        responseHandler.successResponse(res,'languageAddSuccess', newLanguage);
    } catch (error) {
        responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};


exports.getLanguages = async (req, res) => {
    try {
        const { page = 1, limit, languageName = "", languageCulture = "", seoCode = "" } = req.query;

        // Construct the query
        const query = {
            $or: [
                { languageName: { $regex: languageName, $options: "i" } },
                { languageCulture: { $regex: languageCulture, $options: "i" } },
                { seoCode: { $regex: seoCode, $options: "i" } },
                { status: 1 },
            ],
        };
        const skip = (page - 1) * limit;

        const totalRecords = await Language.countDocuments(query);

        const languages = await Language.getAll({
            limit: Number(limit),
            skip,
            sort: { createdAt: -1 }, 
            query, 
        });

        // Respond with success
        responseHandler.successResponse(res, "languageGetAllDataSuccess", {
            languages,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getLanguageById = async (req, res) => {
    try {
        const { id } = req.params;

        // Call the common function with the id and res object
        const language = await Language.getById(id);

        responseHandler.successResponse(res,'languageGetDataByIdSuccess', language);
    } catch (error) {
        // Handle any unexpected errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateLanguage = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;

        if (updates.markAsDefault) {
            await Language.updateMany({ markAsDefault: true, _id: { $ne: id } }, { $set: { markAsDefault: false } });
          }

        const updatedLanguage = await Language.updateById( id , { ...updates, updatedBy:req.user.id, updatedAt: Date.now() });

        if (!updatedLanguage) {
           return responseHandler.errorResponse(res,'languageNotFound')
        }

        responseHandler.successResponse(res,'languageUpdateSuccess', updatedLanguage);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

// Delete Language
exports.deleteLanguage = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedLanguage = await Language.softDeleteById(id);

        if (!deletedLanguage) {
           return responseHandler.errorResponse(res,'languageNotFound' )
        }

        responseHandler.successResponse(res,'languageDeleteSuccess', deletedLanguage);
    } catch (error) {
          responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.LanguageActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body; 
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await Language.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };