const ProductTag = require("../../models/ProductTag");
const Product = require("../../models/Product");
const responseHandler = require("../../utils/responseHandler");


exports.getAllProductTag = async (req, res) => {
    try {
        const { page = 1, limit, tagName = "" } = req.query;

        const query = {};

        if (tagName.trim() !== "") {
            query.tagName = { $regex: tagName, $options: "i" }; 
        }

        const skip = (page - 1) * limit;

        // Get the total number of records
        const totalRecords = await ProductTag.countDocuments(query);

        // Get product tags based on the query
        const productTags = await ProductTag.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        // Fetch productTagCount for each tag
        const tagIds = productTags.map(tag => tag._id);
        const productCounts = await Product.aggregate([
            { $match: { productTagId: { $in: tagIds } } },
            { $unwind: "$productTagId" },
            { $group: { _id: "$productTagId", count: { $sum: 1 } } },
        ]);

        // Map counts back to product tags
        const tagCountsMap = productCounts.reduce((acc, curr) => {
            acc[curr._id.toString()] = curr.count;
            return acc;
        }, {});

        // Attach productTagCount to each tag
        const productTagsWithCounts = productTags.map(tag => ({
            ...tag.toObject(),
            productTagCount: tagCountsMap[tag._id.toString()] || 0,
        }));

        // Return response
        responseHandler.successResponse(res, "GetAllDataSuccess", {
            productTags: productTagsWithCounts,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};





exports.getProductTagById = async (req, res) => {
    try {
        const { id } = req.params;
        const tags = await ProductTag.getById(id);


        responseHandler.successResponse(res,'GetDataByIdSuccess', tags);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateProductTag = async (req, res) => {
    try {
        const { id,tagName } = req.body;
        const updatedData = await ProductTag.updateById( id , { tagName, updatedAt: Date.now() });

        if (!updatedData) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updatedData);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message)
    }
};

exports.getActiveProductTags = async (req, res) => {
  try {
    const query = { isDeleted: false, status: 1 };

    const result = await ProductTag.getData({
      sort: { createdAt: -1 },
      query,
    });

    responseHandler.successResponse(res, "GetAllDataSuccess", result);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.ProductTagMultiActiveDeActive = async (req, res) => {
    try {
      const { ids, isDeleted } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return responseHandler.errorResponse(res, "InvalidRequest");
      }

      const updateResult = await ProductTag.ActiveDeActiveMultiple(ids, isDeleted);
  
      if (updateResult.nModified === 0) {
        return responseHandler.errorResponse(res, "NotFound");
      }
      const updatedData = await ProductTag.find(
        { _id: { $in: ids } },
        { tagName: 1, isDeleted: 1 } 
      );
  
      return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
    } catch (error) {
      return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };