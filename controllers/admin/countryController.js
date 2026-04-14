const Country = require('../../models/Country'); // Adjust path if needed
const responseHandler = require('../../utils/responseHandler'); // Adjust path if needed

// Create a new country
exports.addCountry = async (req, res) => {
  try {
    const data = req.body;
    const newCountry = await Country.addNew({ ...data, createdBy: req.user.id });
    responseHandler.successResponse(res, "CountryAddSuccess", newCountry);
  } catch (err) {
    responseHandler.errorResponse(res, 'InternalServerError', err.message);
  }
};

// Get all countries with pagination, sorting, and filtering
exports.getAllCountries = async (req, res) => {
  try {
    const { page = 1, limit, countryName = '' } = req.query;

    const query = {
      countryName: { $regex: countryName, $options: "i" },
      status: 1
    };

    const options = {
      limit: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
      sort: { order: 1 },
      query,
    };

    const countries = await Country.getAll(query, options);
    const totalRecords = await Country.countDocuments(query);

    responseHandler.successResponse(res, "CountryGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      countries,
    });
  } catch (err) {
    responseHandler.errorResponse(res, 'InternalServerError', err.message);
  }
};

// Get a single country by ID
exports.getCountryById = async (req, res) => {
  try {
    const countryId = req.params.id;
    const country = await Country.getById(countryId);
    responseHandler.successResponse(res, "CountryGetDataByIdSuccess", country);
  } catch (err) {
    responseHandler.errorResponse(res, 'InternalServerError', err.message);
  }
};

// Update a country
exports.updateCountry = async (req, res) => {
  try {
    const { id } = req.body;
    const data = req.body;

    const country = await Country.getById(id);
    if (!country) {
      return responseHandler.errorResponse(res, 'CountryNotFound');
    }

    const updatedCountry = await Country.updateById(id, { ...data, updatedBy: req.user.id });
    responseHandler.successResponse(res, "CountryUpdateSuccess", updatedCountry);
  } catch (err) {
    responseHandler.errorResponse(res, 'InternalServerError', err.message);
  }
};

exports.getActiveCountries = async (req, res) => {
  try {
    const query = { isDeleted: false, status: 1 };

    const result = await Country.getData({
      sort: { order: 1 },
      query,
    });

    responseHandler.successResponse(res, "GetAllDataSuccess", result);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.CountryMultiActiveDeActive = async (req, res) => {
  try {
    const { ids, isDeleted } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const updateResult = await Country.ActiveDeActiveMultiple(ids, isDeleted);

    if (updateResult.nModified === 0) {
      return responseHandler.errorResponse(res, "CountryNotFound");
    }
    const updatedData = await Country.find(
      { _id: { $in: ids } },
      { countryName: 1, isDeleted: 1 }
    );

    return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
  } catch (error) {
    return responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
