const Currency = require("../../models/Currency");
const responseHandler = require("../../utils/responseHandler");

// Create a new currency
exports.addCurrency = async (req, res) => {
  try {
    const data = req.body;
    const newCurrency = await Currency.createNew({...data, createdBy:req.user.id});
    responseHandler.successResponse(res, "CurrencyAddSuccess", newCurrency);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get all currencies with pagination and filtering


exports.getAllCurrencies = async (req, res) => {
  try {
    const { page = 1, limit,status = 1 } = req.query;
    const skip = (page - 1) * limit;

const query = {status}
    const currencies = await Currency.getAll({
      query,
      limit: Number(limit),
      skip,
    });

    // Fetch total records and resources using static method
    const totalRecords = await Currency.countDocuments(query);
    responseHandler.successResponse(res, "CurrencyGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      currencies,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get currency by ID
exports.getCurrencyById = async (req, res) => {
  try {
    const { id } = req.params;
    const currency = await Currency.getById(id);
    responseHandler.successResponse(res, "CurrencyGetDataByIdSuccess", currency);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update a currency
exports.updateCurrency = async (req, res) => {
  try {
    const { id } = req.body;
    const data = req.body;
    const updatedCurrency = await Currency.updateById(id, {...data, updatedBy:req.user.id});
    responseHandler.successResponse(res, "CurrencyUpdateSuccess", updatedCurrency);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.updatePrimaryExchangeRateCurrency = async (req, res) => {
  try {
    const { id, primaryExchangeRateCurrency } = req.body;

    if (primaryExchangeRateCurrency) {
      // Set other records' PrimaryExchangeRateCurrency to false
      await Currency.updateMany(
        { primaryExchangeRateCurrency: true, _id: { $ne: id } },
        { $set: { primaryExchangeRateCurrency: false } }
      );

      // Update the specified record
      const updatedCurrency = await Currency.findByIdAndUpdate(
        id,
        { primaryExchangeRateCurrency: true },
        { new: true }
      );

      return responseHandler.successResponse(res, "Success", updatedCurrency);
    } else {
      return responseHandler.errorResponse(
        res,
        "BadRequest",
        "PrimaryExchangeRateCurrency must be true"
      );
    }
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.updatePrimaryStoreCurrency = async (req, res) => {
  try {
    const { id, primaryStoreCurrency } = req.body;

    if (primaryStoreCurrency) {
      // Set other records' PrimaryStoreCurrency to false
      await Currency.updateMany(
        { primaryStoreCurrency: true, _id: { $ne: id } },
        { $set: { primaryStoreCurrency: false } }
      );

      // Update the specified record
      const updatedCurrency = await Currency.findByIdAndUpdate(
        id,
        { primaryStoreCurrency: true },
        { new: true }
      );

      return responseHandler.successResponse(res, "Success", updatedCurrency);
    } else {
      return responseHandler.errorResponse(
        res,
        "BadRequest",
        "PrimaryStoreCurrency must be true"
      );
    }
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};



// Soft delete a currency
exports.deleteCurrency = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCurrency = await Currency.softDeleteById(id);
    responseHandler.successResponse(res, "CurrencyDeleteSuccess", deletedCurrency);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.CurrencyActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body;  
      const updatedCurrency = await Currency.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      // Handle any errors
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
