const ManufacturerProducts = require("../../models/ManufacturerProducts");
const responseHandler = require("../../utils/responseHandler");
const Product = require('../../models/Product')
const mongoose = require("mongoose");

// Add 
exports.addManufacturerProduct = async (req, res) => {
    try {
        const { manufacturerId, productIds } = req.body;

        const manufacturerproducts = await Promise.all(
            productIds.map(async (productId) => {
                // Check if the manufacturer-product relationship already exists
                const existingRecord = await ManufacturerProducts.findOne({ manufacturerId, productId });

                if (!existingRecord) {
                    // Create a new record only if it doesn't exist
                    return await ManufacturerProducts.createNew({
                        manufacturerId,
                        productId
                    });
                }
                return existingRecord; // Return existing record to avoid duplicates
            })
        );

        responseHandler.successResponse(res, 'AddSuccess', manufacturerproducts);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getAllManufacturerProducts = async (req, res) => {
    try {
        const { page = 1, limit, manufacturerId } = req.query;

        if (!manufacturerId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }

        const query = { manufacturerId };
        const skip = (page - 1) * limit;

        // Count total records
        const totalRecords = await ManufacturerProducts.countDocuments(query);

        // Fetch related products
        const manufacturerProducts = await ManufacturerProducts.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });
        // Fetch related product names from the Product model
        const manufacturerProductIds = manufacturerProducts.map(rp => rp.productId);
        // console.log(categoryProductIds);
        const products = await Product.find(
            { _id: { $in: manufacturerProductIds } },
            "productName" // Fetch only the 'name' field
        );

        // Create a map of relatedProductId to productName
        const productMap = products.reduce((acc, product) => {
            acc[product._id.toString()] = product.productName;
            return acc;
        }, {});

        // Add relatedProductName to each related product
        const result = manufacturerProducts.map(rp => ({
            ...rp.toObject(),
            productName: productMap[rp.productId.toString()] || null, // Changed manufacturerProductId to productId
        }));

        // Respond with the data
        responseHandler.successResponse(res, "GetAllDataSuccess", {
            products: result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




// Update 
exports.updateManufacturerProduct = async (req, res) => {
    try {
        const { id,order} = req.body;

        if(!id ){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await ManufacturerProducts.updateById( id , {order, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};

exports.ManufacturerProductActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      if(!id ){
        responseHandler.errorResponse(res,'InvalidRequest')
      }
      const updated = await ManufacturerProducts.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};