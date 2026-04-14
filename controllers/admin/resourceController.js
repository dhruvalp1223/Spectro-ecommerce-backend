const Resource = require("../../models/Resource");
const responseHandler = require("../../utils/responseHandler");

// Add Resource
exports.addResource = async (req, res) => {
  try {
    const { resourceName, resourceValue, languageId } = req.body;

    // Check if the resource already exists
    const existingResource = await Resource.findOne({ resourceName, languageId });
    if (existingResource) {
      return responseHandler.errorResponse(res, "AlreadyExist");
    }

    // Create a new resource using the static method
    const resource = await Resource.createNew({ resourceName, resourceValue, languageId });

    responseHandler.successResponse(res, "resourceAddSuccess", resource);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Update Resource
exports.updateResource = async (req, res) => {
  try {
    const { id, resourceName, resourceValue, languageId, isDeleted, status } = req.body;

    if (!id || !resourceValue) {
      return responseHandler.errorResponse(res, "RequiredField");
    }

    // Update the resource using the static method
    const updatedResource = await Resource.updateById(id, {
      resourceName,
      resourceValue,
      languageId,
      isDeleted,
      status,
      updatedAt: Date.now(),
    });

    if (!updatedResource) {
      return responseHandler.errorResponse(res, "resourceNotFound");
    }

    responseHandler.successResponse(res, "resourceUpdateSuccess", updatedResource);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Get Resources
exports.getResources = async (req, res) => {
  try {
    const { page = 1, limit, languageId, resourceName = "", resourceValue = "" } = req.query;

    if (!languageId) {
      return responseHandler.errorResponse(res, "RequiredField");
    }

    const query = {
      languageId
    };
    if (resourceName.trim() !== "") {
      query.resourceName = { $regex: resourceName, $options: "i" };
    }
    if (resourceValue.trim() !== "") {
      query.resourceValue = { $regex: resourceValue, $options: "i" };
    }
    const options = {
      limit: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
      sort: { createdAt: -1 },
      query,
    };

    // Fetch total records and resources using static method
    const totalRecords = await Resource.countDocuments(query);
    const resources = await Resource.getAll(query, options);

    responseHandler.successResponse(res, "resourceGetAllDataSuccess", {
      currentPage: Number(page),
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      resources,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};



exports.ResourceActiveDeActive = async (req, res) => {
  try {
    const { id, isDeleted } = req.body;
    const updated = await Resource.ActiveDeActive(id, isDeleted);
    responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
    // Handle any errors
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
