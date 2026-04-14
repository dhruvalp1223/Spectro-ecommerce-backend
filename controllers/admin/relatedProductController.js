const RelatedProduct = require("../../models/RelatedProduct");
const responseHandler = require("../../utils/responseHandler");
const Product = require('../../models/Product')
const mongoose = require("mongoose");

// Add 
exports.addRelatedProduct = async (req, res) => {
    try {
        const { productId, relatedProductIds } = req.body;

        const relatedproducts = await Promise.all(
            relatedProductIds.map(async (relatedProductId) => {
                // Check if the related product already exists for the given productId
                const existingRecord = await RelatedProduct.findOne({ productId, relatedProductId });

                if (!existingRecord) {
                    // Create a new record only if it doesn't exist
                    return await RelatedProduct.createNew({
                        productId,
                        relatedProductId
                    });
                }
                return existingRecord; // Return existing record to avoid duplicates
            })
        );

        responseHandler.successResponse(res, 'AddSuccess', relatedproducts);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.getAllRelatedProducts = async (req, res) => {
    try {
        const { page = 1, limit, productId } = req.query;

        if (!productId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }

        const query = { productId };
        const skip = (page - 1) * limit;

        // Count total records
        const totalRecords = await RelatedProduct.countDocuments(query);

        // Fetch related products
        const relatedProducts = await RelatedProduct.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        // Fetch related product names from the Product model
        const relatedProductIds = relatedProducts.map(rp => rp.relatedProductId);
        const products = await mongoose.model("Product").find(
            { _id: { $in: relatedProductIds } },
            "productName" // Fetch only the 'name' field
        );

        // Create a map of relatedProductId to productName
        const productMap = products.reduce((acc, product) => {
            acc[product._id.toString()] = product.productName;
            return acc;
        }, {});

        // Add relatedProductName to each related product
        const result = relatedProducts.map(rp => ({
            ...rp.toObject(),
            relatedProductName: productMap[rp.relatedProductId] || null,
        }));

        // Respond with the data
        responseHandler.successResponse(res, "GetAllDataSuccess", {
            relatedProducts: result,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




// Update Language
exports.updateRelatedProduct = async (req, res) => {
    try {
        const { id,order,productId} = req.body;

        if(!id ){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await RelatedProduct.updateById( id , {order, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};

exports.RelatedProductActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      if(!id ){
        responseHandler.errorResponse(res,'InvalidRequest')
      }
      const updated = await RelatedProduct.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};