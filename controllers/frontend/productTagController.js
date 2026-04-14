const ProductTag = require("../../models/ProductTag");
const Product = require("../../models/Product");
const MultiMediaImage = require("../../models/MultiMediaImage");
const responseHandler = require("../../utils/responseHandler");
const mongoose = require("mongoose");



exports.getProductTagsData = async (req, res) => {
    try {
        const query = { isDeleted: false, status: 1 };

        const options = {
            sort: { order: 1 },
            query,
        };

        // Fetch data using the common getAll method
        const producttags = await ProductTag.getData(options);

        const formatteddata = await Promise.all(
            producttags.map(async (tag) => {
                return {
                    _id: tag._id,
                    tagName: tag.tagName,
                };
            })
        );

        // Respond with formatted data
        responseHandler.successResponse(res, "GetAllDataSuccess", formatteddata);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getProductsByProductTagId = async (req, res) => {
    try {
        const { page = 1, limit, productTagId } = req.query;

        if (!productTagId) {
            return responseHandler.errorResponse(res, "BadRequest");
        }

        // Ensure `productTagId` is converted to a valid ObjectId
        let productTagObjectId;
        try {
            productTagObjectId = new mongoose.Types.ObjectId(productTagId);
        } catch (error) {
            return responseHandler.errorResponse(res, "InternalServerError",error.message);
        }

        const query = {
            productTagId: { $in: [productTagObjectId] },
            isDeleted: false,
            status: 1,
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
            isDeleted: false,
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
                sku: product.sku,
                price: product.price,
                oldPrice: product.oldPrice,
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


