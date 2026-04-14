const Category = require("../../models/Category");
const Product = require("../../models/Product");
const MultiMediaImage = require("../../models/MultiMediaImage");
const CategoryProduct = require("../../models/CategoryProducts");

const Review = require("../../models/Review");
const responseHandler = require("../../utils/responseHandler");
const mongoose = require("mongoose");



exports.getAllCategoryData = async (req, res) => {
    try {
        const query = {  isDeleted: false, status: 1};

        const options = {
            sort: { order: 1 },
            query,
        };

        // Fetch data using the common getAll method
        const categories = await Category.getData(options);

        const formattedCategory = await Promise.all(
            categories.map(async (category) => {
                return {
                    _id: category._id,
                    categoryName: category.categoryName,
                    description: category.description,
                    parentCategory:category.parentCategory,
                    categoryImage: category.categoryImage ? `categoryImages/${manufacturer.categoryImage}` : null,
                    searchEngineFriendlyPageName: category.searchEngineFriendlyPageName
                };
            })
        );

        // Respond with formatted data
        responseHandler.successResponse(res, "GetAllDataSuccess", formattedCategory);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// exports.getProductsByCategory = async (req, res) => {
//   try {
//     const { page = 1, limit, categoryId } = req.query;

//     if (!categoryId) {
//       return responseHandler.errorResponse(res, "BadRequest");
//     }

//     // Ensure `categoryId` is converted to a valid ObjectId
//     let categoryObjectId;
//     try {
//       categoryObjectId = new mongoose.Types.ObjectId(categoryId);
//     } catch (error) {
//       return responseHandler.errorResponse(res, "BadRequest");
//     }

//     const query = {
//       categoryId: { $in: [categoryObjectId] },
//       isDeleted: false,
//       status: 1,
//     };

//     const skip = (page - 1) * limit;

//     const totalRecords = await Product.countDocuments(query);

//     const products = await Product.getAll({
//       limit: Number(limit),
//       skip,
//       sort: { order: 1 },
//       query,
//     });

//     const productIds = products.map((product) => product._id);

//     const multimediaImages = await MultiMediaImage.find({
//       productId: { $in: productIds },
//       isDeleted: false,
//     }).select("productId multimediaImage");

//     const productImageMap = multimediaImages.reduce((acc, image) => {
//       acc[image.productId.toString()] = image.multimediaImage;
//       return acc;
//     }, {});

//     // Use Promise.all to resolve all the promises
//     const mappedProducts = await Promise.all(
//       products.map(async (product) => {
//         const productImageUrl = productImageMap[product._id.toString()]
//           ? `multimediaImages/${productImageMap[product._id.toString()]}`
//           : null;

//         const { averageRating, reviewCount } = await Review.getAverageRating(product._id);

//         return {
//           _id: product._id,
//           productName: product.productName,
//           sku: product.sku,
//           price: product.price,
//           oldPrice: product.oldPrice,
//           searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
//           productImageUrl,
//           averageRating,
//           reviewCount,
//         };
//       })
//     );

//     // Respond with the formatted data
//     responseHandler.successResponse(res, "GetAllDataSuccess", {
//       products: mappedProducts,
//       totalRecords,
//       currentPage: Number(page),
//       totalPages: Math.ceil(totalRecords / limit),
//     });
//   } catch (error) {
//     console.error("Error in getProductsByCategory:", error);
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };

exports.getProductsByCategory = async (req, res) => {
  try {
    const { searchEngineFriendlyPageName } = req.query;

    if (!searchEngineFriendlyPageName) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

      const categoryData = await Category.findOne({searchEngineFriendlyPageName : searchEngineFriendlyPageName});

    // Find products linked to the given category, sorted by `order`
    const categoryProducts = await CategoryProduct.find({
      categoryId: categoryData._id,
      isDeleted: false,
      status: 1,
    })
      .sort({ order: 1 }) // Sorting by order field
      .lean();


    const productIds = categoryProducts.map((cp) => cp.productId);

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

    const mappedProducts = await Promise.all(
      categoryProducts.map(async (categoryProduct) => {
        const product = products.find((p) => p._id.toString() === categoryProduct.productId.toString());

        if (!product) return null;

        const productImageUrl = productImageMap[product._id.toString()]
          ? `multimediaImages/${productImageMap[product._id.toString()]}`
          : null;

        const { averageRating, reviewCount } = await Review.getAverageRating(product._id);

        return {
          _id: product._id,
          productName: product.productName,
          categoryName:categoryData.categoryName,
          sku: product.sku,
          price: product.price,
          oldPrice: product.oldPrice,
          searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
          productImageUrl,
          averageRating,
          reviewCount,
          order: categoryProduct.order, // Include order field
        };
      })
    );

    // Filter out null values (in case a product was deleted)
    const finalProducts = mappedProducts.filter((p) => p !== null);

    // const totalRecords = await CategoryProduct.countDocuments({
    //   categoryId: categoryObjectId,
    //   isDeleted: false,
    //   status: 1,
    // });

    responseHandler.successResponse(res, "GetAllDataSuccess",finalProducts,
);
  } catch (error) {
    console.error("Error in getProductsByCategory:", error);
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.getSubCategoriesByParentCategoryId = async (req, res) => {
  try {
    const { parentCategoryId } = req.query;

    if (!parentCategoryId) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    const options = {
      sort: { order: 1 }, // Sort by order
      query: {
        parentCategory: parentCategoryId,
        isDeleted: false,
        status: 1,
      },
    };

    const subCategories = await Category.getData(options);

    // if (!subCategories.length) {
    //   return responseHandler.successResponse(res, "NotFound", []);
    // }

    // Map subcategories for the response
    const mappedSubCategories = subCategories.map((subCategory) => ({
      _id: subCategory._id,
      categoryName: subCategory.categoryName,
      description: subCategory.description,
      categoryImage: `categoryImages/${subCategory.categoryImage}`,
      published: subCategory.published,
      showOnHomePage: subCategory.showOnHomePage,
      includeInTopMenu: subCategory.includeInTopMenu,
      searchEngineFriendlyPageName: subCategory.searchEngineFriendlyPageName,
      metaTitle: subCategory.metaTitle,
      metaKeywords: subCategory.metaKeywords,
      metaDescription: subCategory.metaDescription,
    }));

    // Respond with formatted subcategories
    responseHandler.successResponse(res, "Success", mappedSubCategories);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};