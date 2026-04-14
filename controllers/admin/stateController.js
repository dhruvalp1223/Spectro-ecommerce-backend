const State = require("../../models/State");
const responseHandler = require("../../utils/responseHandler");

// Add Resource
exports.addState = async (req, res) => {
  try {
    // const { stateName, abbreviation, countryId, published, order } = req.body;
    const { stateName, countryId, order } = req.body;


    // Check if the resource already exists
    const existingState = await State.findOne({ stateName, countryId });
    if (existingState) {
      return responseHandler.errorResponse(res, "AlreadyExist");
    }

    // Create a new resource using the static method
    const state = await State.createNew({
      stateName,
      // abbreviation,
      countryId,
      // published,
      order,
    });

    responseHandler.successResponse(res, "StateAddSuccess", state);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update Resource
exports.updateState = async (req, res) => {
  try {
    const {
      id,
      stateName,
      // abbreviation,
      countryId,
      // published,
      order,
      isDeleted,
      status,
    } = req.body;

    if (!id ) {
      return responseHandler.errorResponse(res, "RequiredField");
    }

    // Update the resource using the static method
    const updatedState = await State.updateById(id, {
      stateName,
      // abbreviation,
      countryId,
      // published,
      order,
      isDeleted,
      status,
      updatedAt: Date.now(),
    });

    if (!updatedState) {
      return responseHandler.errorResponse(res, "StateNotFound");
    }

    responseHandler.successResponse(res, "StateUpdateSuccess", updatedState);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get Resources
exports.getStates = async (req, res) => {
  try {
    const {
      page = 1,
      limit,
      countryId,
      stateName = "",
      // abbreviation = "",
    } = req.query;

    if (!countryId) {
      return responseHandler.errorResponse(res, "RequiredField");
    }

    const query = {
        countryId,
        stateName: { $regex: stateName, $options: "i" },
        // abbreviation: { $regex: abbreviation, $options: "i" },
    };

    const options = {
      limit: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
      sort: { order: 1 },
      query,
    };

    // Fetch total records and resources using static method
    const totalRecords = await State.countDocuments(query);
    const states = await State.getAll(query, options);

    responseHandler.successResponse(res, "StateGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      states,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.getStateById = async (req, res) => {
    try {
        const { id } = req.params;

        // Call the common function with the id and res object
        const state = await State.getById(id);

        responseHandler.successResponse(res,'StateGetDataByIdSuccess', state);
    } catch (error) {
        // Handle any unexpected errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.getActiveStates = async (req, res) => {
  try {
      const { countryId } = req.query;      
      const query = countryId === 'null' 
      ? { countryId: null,isDeleted:false,status:1 }
      : { countryId ,isDeleted:false,status:1};  

      // const query = {specificationAttributeGroupId,isDeleted:false,status:1};

      const result = await State.getData({
          sort: { order: 1 },
          query,
      });

      responseHandler.successResponse(res, "GetAllDataSuccess", result);
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


// Delete Resource
exports.deleteState = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete the resource using the static method
    const deletedState = await State.softDeleteById(id);

    if (!deletedState) {
      return responseHandler.errorResponse(res, "StateNotFound");
    }

    responseHandler.successResponse(res, "StateDeleteSuccess", deletedState);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.stateActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      const updated = await State.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};