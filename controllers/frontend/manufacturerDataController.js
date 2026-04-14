const Manufacturer = require("../../models/Manufacturer");
const Product = require("../../models/Product");
const MultiMediaImage = require("../../models/MultiMediaImage");
const responseHandler = require("../../utils/responseHandler");
const ManufacturerProduct = require("../../models/ManufacturerProducts");
const mongoose = require("mongoose");



exports.getAllManufacturerData = async (req, res) => {
    try {
        const query = {  isDeleted: false, status: 1 };

        const options = {
            sort: { order: 1 },
            query,
        };

        // Fetch data using the common getAll method
        const manufacturer = await Manufacturer.getData(options);

        const formattedManufacturer = await Promise.all(
            manufacturer.map(async (manufacturer) => {
                return {
                    _id: manufacturer._id,
                    manufacturerName: manufacturer.manufacturerName,
                    description: manufacturer.description,
                    manufacturerImage: manufacturer.manufacturerImage ? `manufacturerImages/${manufacturer.manufacturerImage}` : null,
                    searchEngineFriendlyPageName: manufacturer.searchEngineFriendlyPageName
                };
            })
        );

        // Respond with formatted data
        responseHandler.successResponse(res, "GetAllDataSuccess", formattedManufacturer);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// exports.getAllProductsByManufacturerId = async (req, res) => {
//   try {
//     const { page = 1, limit = 10, manufacturerId } = req.query;

//     if (!manufacturerId) {
//       return responseHandler.errorResponse(res, "BadRequest");
//     }

//     // Convert `manufacturerId` to ObjectId safely
//     let manufacturerObjectId;
//     try {
//       manufacturerObjectId = new mongoose.Types.ObjectId(manufacturerId);
//     } catch (error) {
//       return responseHandler.errorResponse(res, "BadRequest");
//     }

//     const skip = (page - 1) * limit;

//     // Fetch manufacturer-specific products sorted by `order`
//     const manufacturerProducts = await ManufacturerProduct.find({
//       manufacturerId: manufacturerObjectId,
//       isDeleted: false,
//       status: 1,
//     })
//       .sort({ order: 1 }) // Sorting by `order` field
//       .skip(skip)
//       .limit(Number(limit))
//       .lean();

//     if (manufacturerProducts.length === 0) {
//       return responseHandler.successResponse(res, "NotFound", {
//         products: [],
//         totalRecords: 0,
//         currentPage: Number(page),
//         totalPages: 0,
//       });
//     }

//     const productIds = manufacturerProducts.map((mp) => mp.productId);

//     // Fetch product details
//     const products = await Product.find({
//       _id: { $in: productIds },
//       isDeleted: false,
//       status: 1,
//     }).lean();

//     const multimediaImages = await MultiMediaImage.find({
//       productId: { $in: productIds },
//       isDeleted: false,
//     }).select("productId multimediaImage");

//     const productImageMap = multimediaImages.reduce((acc, image) => {
//       acc[image.productId.toString()] = image.multimediaImage;
//       return acc;
//     }, {});

//     const mappedProducts = manufacturerProducts.map((manufacturerProduct) => {
//       const product = products.find(
//         (p) => p._id.toString() === manufacturerProduct.productId.toString()
//       );

//       if (!product) return null;

//       const productImageUrl = productImageMap[product._id.toString()]
//         ? `multimediaImages/${productImageMap[product._id.toString()]}`
//         : null;

//       return {
//         _id: product._id,
//         productName: product.productName,
//         sku: product.sku,
//         price: product.price,
//         oldPrice: product.oldPrice,
//         searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
//         productImageUrl,
//         order: manufacturerProduct.order, // Include order field
//       };
//     });

//     // Remove null values (if any product was deleted)
//     const finalProducts = mappedProducts.filter((p) => p !== null);

//     const totalRecords = await ManufacturerProduct.countDocuments({
//       manufacturerId: manufacturerObjectId,
//       isDeleted: false,
//       status: 1,
//     });

//     responseHandler.successResponse(res, "GetAllDataSuccess", {
//       products: finalProducts,
//       totalRecords,
//       currentPage: Number(page),
//       totalPages: Math.ceil(totalRecords / limit),
//     });
//   } catch (error) {
//     console.error("Error in getAllProductsByManufacturerId:", error);
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };


exports.getAllProductsByManufacturerId = async (req, res) => {
  try {
    const { searchEngineFriendlyPageName } = req.query;

    if (!searchEngineFriendlyPageName) {
      return responseHandler.errorResponse(res, "BadRequest");
    }


    const manufacturerData = await Manufacturer.findOne({searchEngineFriendlyPageName : searchEngineFriendlyPageName});

    // Fetch manufacturer-specific products sorted by `order`
    const manufacturerProducts = await ManufacturerProduct.find({
      manufacturerId: manufacturerData._id,
      isDeleted: false,
      status: 1,
    })
      .sort({ order: 1 }) // Sorting by `order` field
      .lean();


    const productIds = manufacturerProducts.map((mp) => mp.productId);

    // Fetch product details
    const products = await Product.find({
      _id: { $in: productIds },
      isDeleted: false,
      status: 1,
    }).lean();

    const multimediaImages = await MultiMediaImage.find({
      productId: { $in: productIds },
      isDeleted: false,
    }).select("productId multimediaImage").sort({order : -1});

    const productImageMap = multimediaImages.reduce((acc, image) => {
      acc[image.productId.toString()] = image.multimediaImage;
      return acc;
    }, {});

    const mappedProducts = manufacturerProducts.map((manufacturerProduct) => {
      const product = products.find(
        (p) => p._id.toString() === manufacturerProduct.productId.toString()
      );

      if (!product) return null;

      const productImageUrl = productImageMap[product._id.toString()]
        ? `multimediaImages/${productImageMap[product._id.toString()]}`
        : null;

      return {
        _id: product._id,
        productName: product.productName,
        manufacturerName:manufacturerData.manufacturerName,
        sku: product.sku,
        price: product.price,
        oldPrice: product.oldPrice,
        searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
        productImageUrl,
        order: manufacturerProduct.order, // Include order field
      };
    });

    // Remove null values (if any product was deleted)
    const finalProducts = mappedProducts.filter((p) => p !== null);

    // const totalRecords = await ManufacturerProduct.countDocuments({
    //   manufacturerId: manufacturerObjectId,
    //   isDeleted: false,
    //   status: 1,
    // });

    responseHandler.successResponse(res, "GetAllDataSuccess",finalProducts,
);
  } catch (error) {
    console.error("Error in getAllProductsByManufacturerId:", error);
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};