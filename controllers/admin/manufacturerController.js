const Manufacturer = require("../../models/Manufacturer");
const Product = require("../../models/Product");
const MultiMediaImage = require("../../models/MultiMediaImage");
const mongoose = require("mongoose");

const responseHandler = require("../../utils/responseHandler");
const Config = require('../../config/config')

// Add Language
exports.addManufacturer = async (req, res) => {
  try {
    const { manufacturerName, description, order, searchEngineFriendlyPageName, metaTitle, metaKeywords, metaDescription } = req.body;
    const manufacturerImage = req.file ? req.file.originalname : null;

    const newManufacturer = await Manufacturer.createNew({
      manufacturerName,
      manufacturerImage,
      description,
      // published,
      order,
      searchEngineFriendlyPageName,
      metaTitle,
      metaKeywords,
      metaDescription,
      createdBy: req.user.id
    });
    responseHandler.successResponse(res, 'ManufacturerAddSuccess', newManufacturer);
  } catch (error) {
    responseHandler.errorResponse(res, 'InternalServerError', error.message)
  }
};


exports.getAllManufacturer = async (req, res) => {
  try {
    const { page = 1, limit, manufacturerName = ""} = req.query;

    const query = {};

    if (manufacturerName.trim() !== "") {
      query.manufacturerName = { $regex: manufacturerName, $options: "i" };
    }

    // Add published query if it's provided
    // if (published.trim() !== "") {
    //   query.published = published === "true";
    // }

    const skip = (page - 1) * limit;

    const totalRecords = await Manufacturer.countDocuments(query);

    const manufacturers = await Manufacturer.getAll({
      limit: Number(limit),
      skip,
      sort: { order: 1 },
      query,
    });

    const manufacturerWithImages = manufacturers.map((manufacturer) => ({
      ...manufacturer.toObject(),
      manufacturerImage: manufacturer.manufacturerImage
        ? `manufacturerImages/${manufacturer.manufacturerImage}`
        : null,
    }));

    responseHandler.successResponse(res, "ManufacturerGetAllDataSuccess", {
      manufacturers: manufacturerWithImages,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getActiveManufacturer = async (req, res) => {
  try {

    const query = { isDeleted: false, status: 1 };

    const manufacturers = await Manufacturer.getData({
      sort: { order: 1 },
      query,
    });

    const manufacturerWithImages = manufacturers.map((manufacturer) => ({
      ...manufacturer,
      manufacturerImage: manufacturer.manufacturerImage
        ? `manufacturerImages/${manufacturer.manufacturerImage}`
        : null,
    }));

    responseHandler.successResponse(res, "ManufacturerGetAllDataSuccess", manufacturerWithImages);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getManufacturerById = async (req, res) => {
  try {
    const { id } = req.params;
    const manufacturer = await Manufacturer.getById(id);

    const manufacturerWithFullPath = {
      ...manufacturer.toObject(),
      manufacturerImage: manufacturer.manufacturerImage
        ? `manufacturerImages/${manufacturer.manufacturerImage}`
        : null,
    };

    responseHandler.successResponse(res, 'ManufacturerGetDataByIdSuccess', manufacturerWithFullPath);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};



exports.updateManufacturer = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const updates = req.body;

    // Fetch the manufacturer by ID
    const manufacturer = await Manufacturer.getById(id);
    if (!manufacturer) {
      return responseHandler.errorResponse(res, "ManufacturerNotFound");
    }

    // Determine updated image
    let updatedManufacturerImage = null;
    if (updates.manufacturerImage && updates.manufacturerImage !== "null" && updates.manufacturerImage !== "") {
      updatedManufacturerImage = manufacturer.manufacturerImage;
    } else if (req.file) {
      updatedManufacturerImage = req.file.originalname;
    }
    else {
      updatedManufacturerImage = null;
    }

    // Set employeeNumber to 0 if it's null, "null", or empty
    let updatedOrder = 0; // Default value
    if (updates.order !== undefined && updates.order !== null && updates.order !== "null" && updates.order !== "") {
      const parsedOrder = Number(updates.order);
      if (!isNaN(parsedOrder)) {
        updatedOrder = parsedOrder;
      }
    }

    // Prepare update payload
    const updatedData = {
      ...updates,
      order:updatedOrder,
      manufacturerImage: updatedManufacturerImage,
      updatedBy: req.user.id,
      updatedAt: Date.now(),
    };

    // Perform update
    const updatedManufacturer = await Manufacturer.updateById(id, updatedData);
    if (!updatedManufacturer) {
      return responseHandler.errorResponse(res, "ManufacturerNotFound");
    }

    return responseHandler.successResponse(res, "ManufacturerUpdateSuccess", updatedManufacturer);
  } catch (error) {
    return responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.ManufacturerMultiActiveDeActive = async (req, res) => {
  try {
    const { ids, isDeleted } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const updateResult = await Manufacturer.ActiveDeActiveMultiple(ids, isDeleted);

    if (updateResult.nModified === 0) {
      return responseHandler.errorResponse(res, "ManufacturerNotFound");
    }
    const updatedData = await Manufacturer.find(
      { _id: { $in: ids } },
      { manufacturerName: 1, isDeleted: 1 }
    );

    return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
  } catch (error) {
    return responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getProductsByManufacturerId = async (req, res) => {
  try {
    const { page = 1, limit, manufacturerId } = req.query;

    if (!manufacturerId) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    // Ensure `manufacturerId` is converted to a valid ObjectId
    let manufacturerObjectId;
    try {
      manufacturerObjectId = new mongoose.Types.ObjectId(manufacturerId);
    } catch (error) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    const query = {
      manufacturerId: { $in: [manufacturerObjectId] }
    };

    const skip = (page - 1) * limit;

    const totalRecords = await Product.countDocuments(query);

    const products = await Product.getAll({
      limit: Number(limit),
      skip,
      sort: { order: 1 },
      query,
    });

    const productIds = products.map((product) => product._id);

    const multimediaImages = await MultiMediaImage.find({
      productId: { $in: productIds },
    }).select("productId multimediaImage");

    const productImageMap = multimediaImages.reduce((acc, image) => {
      acc[image.productId.toString()] = image.multimediaImage;
      return acc;
    }, {});

    const mappedProducts = products.map((product) => {
      const productImageUrl = productImageMap[product._id.toString()]
        ? `multimediaImages/${productImageMap[product._id.toString()]}`
        : null;

      return {
        _id: product._id,
        productName: product.productName,
        order: product.order,
        sku: product.sku,
        isDeleted: product.isDeleted,

        searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
        productImageUrl,
      };
    });

    // Respond with the formatted data
    responseHandler.successResponse(res, "GetAllDataSuccess", {
      products: mappedProducts,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.assignManufacturerToProducts = async (req, res) => {
  try {
    const { manufacturerId, productIds } = req.body;

    // Validate manufacturerId
    if (!manufacturerId || !mongoose.Types.ObjectId.isValid(manufacturerId)) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    // Validate productIds
    if (!Array.isArray(productIds) || productIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    // Check if manufacturer exists
    const manufacturerExists = await Manufacturer.findById(manufacturerId);
    if (!manufacturerExists) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    // Initialize manufacturerId field as an array if it's null or not defined
    await Product.updateMany(
      { _id: { $in: productIds }, $or: [{ manufacturerId: null }, { manufacturerId: { $exists: false } }] },
      { $set: { manufacturerId: [] } }
    );

    // Update products to add the manufacturerId
    const updatedProducts = await Product.updateMany(
      { _id: { $in: productIds } },
      { $addToSet: { manufacturerId } },
      { new: true }
    );

    // Check if any products were updated
    if (!updatedProducts.matchedCount) {
      return responseHandler.errorResponse(res, "SomethingWrong");
    }

    responseHandler.successResponse(res, "Success", {
      matchedCount: updatedProducts.matchedCount,
      modifiedCount: updatedProducts.modifiedCount,
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.removeAssignManufacturerToProduct = async (req, res) => {
  try {
    const { manufacturerId, productId } = req.body;

    if (!manufacturerId || !mongoose.Types.ObjectId.isValid(manufacturerId)) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    const manufacturerExists = await Manufacturer.findById(manufacturerId);
    if (!manufacturerExists) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const product = await Product.findById(productId);
    if (!product) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $pull: { manufacturerId } },
      { new: true } // Return the updated document
    );

    if (!updatedProduct) {
      return responseHandler.errorResponse(res, "SomethingWrong");
    }

    responseHandler.successResponse(res, "Success", {
      productName: updatedProduct.productName,
      manufacturerId: updatedProduct.manufacturerId
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};
