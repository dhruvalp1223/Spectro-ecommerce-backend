const Category = require("../../models/Category");
const Product = require("../../models/Product");
const MultiMediaImage = require("../../models/MultiMediaImage");
const responseHandler = require("../../utils/responseHandler");
const mongoose = require("mongoose");


exports.getAllCategories = async (req, res) => {
  try {
    const { page = 1, limit, categoryName = "" } = req.query;

    const query = {};

    if (categoryName.trim() !== "") {
      query.categoryName = { $regex: categoryName, $options: "i" };
    }

    // Add published query if it's provided
    // if (published.trim() !== "") {
    //   query.published = published === "true";
    // }

    const options = {
      limit: Number(limit),
      skip: (page - 1) * limit,
      sort: { order: 1 },
      query,
    };

    // Fetch data using the common getAll method
    const categories = await Category.getAll(options);

    const formattedCategories = await Promise.all(
      categories.map(async (category) => {
        const path = await Category.getCategoryPath(category);
        return {
          _id: category._id,
          categoryName: category.categoryName,
          description: category.description,
          parentCategory: category.parentCategory,
          categoryImage: category.categoryImage ? `categoryImages/${category.categoryImage}` : null,
          // published: category.published,
          showOnHomePage: category.showOnHomePage,
          includeInTopMenu: category.includeInTopMenu,
          order: category.order,
          searchEngineFriendlyPageName: category.searchEngineFriendlyPageName,
          metaTitle: category.metaTitle,
          metaKeywords: category.metaKeywords,
          metaDescription: category.metaDescription,
          status: category.status,
          isDeleted: category.isDeleted,
          path: path.join(" >> "),
        };
      })
    );

    // Count total records for pagination
    const totalRecords = await Category.countDocuments(query);

    // Respond with formatted data
    responseHandler.successResponse(res, "CategoryGetAllDataSuccess", {
      categories: formattedCategories,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getActiveCategories = async (req, res) => {
  try {

    const query = { isDeleted: false, status: 1 };

    const options = {
      sort: { order: 1 },
      query,
    };
    // Fetch data using the common getAll method
    const categories = await Category.getData(options);

    const formattedCategories = await Promise.all(
      categories.map(async (category) => {
        const path = await Category.getCategoryPath(category);
        return {
          _id: category._id,
          categoryName: category.categoryName,
          description: category.description,
          parentCategory: category.parentCategory,
          categoryImage: category.categoryImage ? `categoryImages/${category.categoryImage}` : null,
          // published: category.published,
          showOnHomePage: category.showOnHomePage,
          includeInTopMenu: category.includeInTopMenu,
          order: category.order,
          searchEngineFriendlyPageName: category.searchEngineFriendlyPageName,
          metaTitle: category.metaTitle,
          metaKeywords: category.metaKeywords,
          metaDescription: category.metaDescription,
          path: path.join(" >> "),
        };
      })
    );
    // Respond with formatted data
    responseHandler.successResponse(res, "CategoryGetAllDataSuccess", formattedCategories);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    // Call the common function with the id and res object
    const category = await Category.getById(id);
    const categoryImagePath = {
      ...category.toObject(),
      categoryImage: category.categoryImage
        ? `categoryImages/${category.categoryImage}`
        : null,
    };

    responseHandler.successResponse(res, 'CategoryGetDataByIdSuccess', categoryImagePath);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.addCategory = async (req, res) => {
  try {
    const {
      categoryName, parentCategory, description,
      showOnHomePage, includeInTopMenu, order,
      searchEngineFriendlyPageName, metaTitle,
      metaKeywords, metaDescription
    } = req.body;

    // Validate categoryName
    if (!categoryName) {
      return responseHandler.errorResponse(res, 'CategoryNameRequired');
    }

    // Handle file upload
    const categoryImage = req.file ? req.file.originalname : null;

    // Handle parentCategory
    let parent = null;
    if (parentCategory && parentCategory !== 'null') {
      if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
        return responseHandler.errorResponse(res, 'BadRequest');
      }
      parent = await Category.findById(parentCategory);
      if (!parent) {
        return responseHandler.errorResponse(res, 'ParentCategoryNotFound');
      }
    }

    // Create new category
    const newCategory = await Category.createNew({
      categoryName,
      categoryImage,
      parentCategory: parent ? parent._id : null,
      description,
      order,
      showOnHomePage,
      includeInTopMenu,
      searchEngineFriendlyPageName,
      metaTitle,
      metaKeywords,
      metaDescription,
      createdBy: req.user.id,
    });

    // Send success response
    responseHandler.successResponse(res, 'CategoryAddSuccess', newCategory);
  } catch (error) {
    responseHandler.errorResponse(res, 'InternalServerError', error.message);
  }
};


exports.updateCategory = async (req, res) => {
  try {
    const {
      id,
      categoryName,
      parentCategory,
      description,
      showOnHomePage,
      includeInTopMenu,
      order,
      searchEngineFriendlyPageName,
      metaTitle,
      metaKeywords,
      metaDescription,
      categoryImage,
    } = req.body;

    const category = await Category.getById(id);
    if (!category) {
      return responseHandler.errorResponse(res, "CategoryNotFound");
    }

    let updatedCategoryImage = null;
    if (categoryImage) {
      updatedCategoryImage = categoryImage !== "null" && categoryImage !== "" ? category.categoryImage : null;
    } else if (req.file) {
      // If a new image is uploaded
      updatedCategoryImage = req.file.originalname;
    } else {
      updatedCategoryImage = category.categoryImage && category.categoryImage !== "null" && category.categoryImage !== "" ? category.categoryImage : null;
    }

    // Handle the parent category and check for circular dependency
    let parent = null;
    if (parentCategory && parentCategory !== "null") {
      parent = await Category.getById(parentCategory);
      if (!parent) {
        return responseHandler.errorResponse(res, "NotFound");
      }

      const isCircular = await checkForCircularDependency(id, parentCategory);
      if (isCircular) {
        return responseHandler.errorResponse(res, "CircularDependencyDetected");
      }

      if (parent._id.equals(id)) {
        return responseHandler.errorResponse(res, "CategoryCannotBeItsOwnParent");
      }
    }

    // Prepare the data to be updated
    const updatedData = {
      categoryName,
      parentCategory: parent ? parent._id : null,
      updatedBy: req.user.id,
      updatedAt: new Date(),
      categoryImage: updatedCategoryImage,  // Use the updated or existing image
    };

    // Add other fields if provided
    if (description) updatedData.description = description;
    // if (published) updatedData.published = published;
    if (showOnHomePage) updatedData.showOnHomePage = showOnHomePage;
    if (includeInTopMenu) updatedData.includeInTopMenu = includeInTopMenu;
    if (order) updatedData.order = order;
    if (searchEngineFriendlyPageName) updatedData.searchEngineFriendlyPageName = searchEngineFriendlyPageName;
    if (metaTitle) updatedData.metaTitle = metaTitle;
    if (metaKeywords) updatedData.metaKeywords = metaKeywords;
    if (metaDescription) updatedData.metaDescription = metaDescription;

    // Update the category in the database
    const updatedCategory = await Category.updateById(id, updatedData);

    // Send success response
    responseHandler.successResponse(res, "CategoryUpdateSuccess", updatedCategory);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


const checkForCircularDependency = async (categoryId, newParentCategoryId) => {
  let currentCategory = await Category.findById(newParentCategoryId);

  while (currentCategory) {
    if (currentCategory._id.equals(categoryId)) {
      return true; // Circular dependency found
    }

    currentCategory = currentCategory.parentCategory
      ? await Category.findById(currentCategory.parentCategory)
      : null;
  }

  return false; // No circular dependency
};


// Delete or activate/deactivate multiple categories
exports.CategoryMultiActiveDeActive = async (req, res) => {
  try {
    const { ids, isDeleted } = req.body;

    // Validate input
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    // Convert isDeleted to boolean
    const isDeletedBoolean = isDeleted === true || isDeleted === "true";

    let categoryIdsToUpdate = [];

    for (const id of ids) {
      // Always include the selected category ID
      categoryIdsToUpdate.push(id);

      if (isDeletedBoolean) {
        // If deactivating, collect all child category IDs
        const collectedIds = await collectCategoryAndSubcategoryIds(id);
        categoryIdsToUpdate = categoryIdsToUpdate.concat(collectedIds);
      } else {
        // If activating, check if the parent is deactivated
        const category = await Category.findById(id);
        if (category && category.parentCategory) {
          const parent = await Category.findById(category.parentCategory);
          if (parent && parent.isDeleted) {
            return responseHandler.errorResponse(
              res,
              "BadRequest",
              `Cannot activate category because its parent is deactivated.`
            );
          }
        }
      }
    }

    // Remove duplicate IDs
    categoryIdsToUpdate = [...new Set(categoryIdsToUpdate)];

    // Update categories in the database
    const result = await Category.ActiveDeActiveMultiple(categoryIdsToUpdate, isDeletedBoolean);

    return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess", result);
  } catch (error) {
    return responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Recursive function to collect category and subcategory IDs
const collectCategoryAndSubcategoryIds = async (categoryId) => {
  const ids = [];

  // Find child categories
  const subcategories = await Category.find({
    parentCategory: categoryId,
  }).lean();

  for (const subcategory of subcategories) {
    ids.push(subcategory._id);
    const subIds = await collectCategoryAndSubcategoryIds(subcategory._id);
    ids.push(...subIds);
  }

  return ids;
};



const buildCategoryTree = (categories, parent = null) => {
  const categoryMap = [];

  // Filter categories based on the parent and create a nested structure
  categories.forEach(category => {
    if (String(category.parentCategory) === String(parent)) {
      const subcategories = buildCategoryTree(categories, category._id);

      categoryMap.push({
        id: category._id,
        categoryName: category.categoryName,
        categoryImage: category.categoryImage,
        subcategories: subcategories.length ? subcategories : [],
      });
    }
  });

  return categoryMap;
};

// exports.getCategoryMenus = async (req, res) => {
//   try {
//     // Fetch all non-deleted categories
//     const categories = await Category.find({status:1}).lean();

//     const categoryTree = buildCategoryTree(categories);

//     responseHandler.successResponse(res, "Success", categoryTree);
//   } catch (error) {
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };

exports.getAllProductByCategory = async (req, res) => {
  try {
    const { page = 1, limit, categoryId } = req.query;

    if (!categoryId) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    // Ensure `categoryId` is converted to a valid ObjectId
    let categoryObjectId;
    try {
      categoryObjectId = new mongoose.Types.ObjectId(categoryId);
    } catch (error) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    const query = {
      categoryId: { $in: [categoryObjectId] }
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
      productId: { $in: productIds }
    }).select("productId multimediaImage");

    const productImageMap = multimediaImages.reduce((acc, image) => {
      acc[image.productId.toString()] = image.multimediaImage;
      return acc;
    }, {});

    // Use Promise.all to resolve all the promises
    const mappedProducts = await Promise.all(
      products.map(async (product) => {
        const productImageUrl = productImageMap[product._id.toString()]
          ? `multimediaImages/${productImageMap[product._id.toString()]}`
          : null;


        return {
          _id: product._id,
          productName: product.productName,
          order: product.order,
          // published: product.published,
          isDeleted: product.isDeleted,
          status: product.status,
          productImageUrl,
        };
      })
    );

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



exports.assignCategoryToProducts = async (req, res) => {
  try {
    const { categoryId, productIds } = req.body;

    // Validate categoryId
    if (!categoryId || !mongoose.Types.ObjectId.isValid(categoryId)) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    // Validate productIds
    if (!Array.isArray(productIds) || productIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    // Check if category exists
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    // Check products and update them
    const productsToUpdate = await Product.find({ _id: { $in: productIds } });
    if (productsToUpdate.length === 0) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const updatedProducts = await Product.updateMany(
      { _id: { $in: productIds } }, // Find products to update
      { $addToSet: { categoryId } }, // Add categoryId to categoryId array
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

exports.removeAssignCategoryToProduct = async (req, res) => {
  try {
    const { categoryId, productId } = req.body;

    if (!categoryId || !mongoose.Types.ObjectId.isValid(categoryId)) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return responseHandler.errorResponse(res, "BadRequest");
    }

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const product = await Product.findById(productId);
    if (!product) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $pull: { categoryId } },
      { new: true } // Return the updated document
    );

    if (!updatedProduct) {
      return responseHandler.errorResponse(res, "SomethingWrong");
    }

    responseHandler.successResponse(res, "Success", {
      productName: updatedProduct.productName,
      categoryId: updatedProduct.categoryId
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};