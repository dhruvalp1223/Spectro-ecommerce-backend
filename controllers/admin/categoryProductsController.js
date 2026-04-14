const CategoryProducts = require("../../models/CategoryProducts");
const responseHandler = require("../../utils/responseHandler");
const Product = require('../../models/Product')
const mongoose = require("mongoose");

// Add 
exports.addCategoryProduct = async (req, res) => {
    try {
        const { categoryId, productIds } = req.body;

        const categoryproducts = await Promise.all(
            productIds.map(async (productId) => {
                // Check if the category-product relationship already exists
                const existingRecord = await CategoryProducts.findOne({ categoryId, productId });

                if (!existingRecord) {
                    // Create a new record only if it doesn't exist
                    return await CategoryProducts.createNew({
                        categoryId,
                        productId
                    });
                }
                return existingRecord; // Return existing record to avoid duplicates
            })
        );

        responseHandler.successResponse(res, 'AddSuccess', categoryproducts);
    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.getAllCategoryProducts = async (req, res) => {
    try {
        const { page = 1, limit, categoryId } = req.query;

        if (!categoryId) {
            return responseHandler.errorResponse(res, 'InvalidRequest');
        }

        const query = { categoryId };
        const skip = (page - 1) * limit;

        // Count total records
        const totalRecords = await CategoryProducts.countDocuments(query);

        // Fetch related products
        const categoryProducts = await CategoryProducts.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });
        // Fetch related product names from the Product model
        const categoryProductIds = categoryProducts.map(rp => rp.productId);
        // console.log(categoryProductIds);
        const products = await Product.find(
            { _id: { $in: categoryProductIds } },
            "productName" // Fetch only the 'name' field
        );

        // Create a map of relatedProductId to productName
        const productMap = products.reduce((acc, product) => {
            acc[product._id.toString()] = product.productName;
            return acc;
        }, {});

        // Add relatedProductName to each related product
        const result = categoryProducts.map(rp => ({
            ...rp.toObject(),
            productName: productMap[rp.productId.toString()] || null, // Changed categoryProductId to productId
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
exports.updateCategoryProduct = async (req, res) => {
    try {
        const { id,order} = req.body;

        if(!id ){
            return responseHandler.errorResponse(res,'InvalidRequest')
        }


        const updated= await CategoryProducts.updateById( id , {order, updatedAt: Date.now() });

        if (!updated) {
           return responseHandler.errorResponse(res,'NotFound')
        }

        responseHandler.successResponse(res,'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res,'InternalServerError', error.message);
    }
};

exports.CategoryProductActiveDeActive = async (req, res) => {
  try {
      const { id, isDeleted } = req.body; 
      if(!id ){
        responseHandler.errorResponse(res,'InvalidRequest')
      }
      const updated = await CategoryProducts.ActiveDeActive(id, isDeleted);
      responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
  } catch (error) {
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};