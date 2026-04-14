const Category = require("../../models/Category");
const GeneralSetting = require("../../models/GeneralSetting");
const NewsItems = require("../../models/NewsItems");
const Product = require("../../models/Product");
const Pages = require("../../models/Pages");
const Slider = require("../../models/SliderMaster");
const Review = require('../../models/Review'); // Adjust the path as necessary

const MultiMediaImage = require("../../models/MultiMediaImage");
const responseHandler = require("../../utils/responseHandler");
const NewsLetter = require("../../models/NewsLetter");

const buildCategoryTree = (categories, parent = null) => {
  const categoryMap = [];

  // Filter categories based on the parent and create a nested structure
  categories.forEach(category => {
    if (String(category.parentCategory) === String(parent)) {
      const subcategories = buildCategoryTree(categories, category._id);

      categoryMap.push({
        _id: category._id,
        categoryName: category.categoryName,
        includeInTopMenu: category.includeInTopMenu,
        searchEngineFriendlyPageName: category.searchEngineFriendlyPageName,
        subcategories: subcategories.length ? subcategories : [],
      });
    }
  });

  return categoryMap;
};

exports.getHeaderCategoriesData = async (req, res) => {
  try {
    // Query to filter categories for the top menu
    const query = {includeInTopMenu:true, isDeleted: false, status: 1 };
    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch all categories using the static method
    const categories = await Category.getData(options);

    // Build the category tree
    const categoryTree = buildCategoryTree(categories);

    // Send the response
    responseHandler.successResponse(res, "GetAllDataSuccess", categoryTree);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getCategoriesData = async (req, res) => {
  try {
    // Query to filter categories for the top menu
    const query = { isDeleted: false, status: 1 };
    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch all categories using the static method
    const categories = await Category.getData(options);

    // Build the category tree
    const categoryTree = buildCategoryTree(categories);

    // Send the response
    responseHandler.successResponse(res, "GetAllDataSuccess", categoryTree);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getHomePageCategories = async (req, res) => {
  try {
    const query = { showOnHomePage: true, isDeleted: false, status: 1 };

    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch data using the common getAll method
    const categories = await Category.getData(options);

    const formattedCategories = await Promise.all(
      categories.map(async (category) => {
        return {
          _id: category._id,
          categoryName: category.categoryName,
          description: category.description,
          parentCategory: category.parentCategory,
          categoryImage: category.categoryImage ? `categoryImages/${category.categoryImage}` : null,
          showOnHomePage: category.showOnHomePage,
          includeInTopMenu: category.includeInTopMenu,
          searchEngineFriendlyPageName: category.searchEngineFriendlyPageName
        };
      })
    );

    // Respond with formatted data
    responseHandler.successResponse(res, "CategoryGetAllDataSuccess", formattedCategories);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.getGeneralSettingsData = async (req, res) => {
  try {
    const query = {};

    const generalSetting = await GeneralSetting.getSingleGeneralSetting(query);
    // Respond with formatted data
    responseHandler.successResponse(res, "GetAllDataSuccess", generalSetting.TOJSON());
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

exports.getNewsItemsData = async (req, res) => {
  try {
    const query = { isDeleted: false, status: 1 };

    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch data using the common getAll method
    const newItems = await NewsItems.getData(options);

    // Respond with formatted data
    responseHandler.successResponse(res, "GetAllDataSuccess", newItems);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getFeaturedProductData = async (req, res) => {
  try {
    const query = { showOnHomePage: true, isDeleted: false, status: 1 };

    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch the products that are featured
    const products = await Product.getData(options);

    const productIds = products.map((product) => product._id);

    // Fetch multimedia images for the featured products
    const multimediaImages = await MultiMediaImage.find({
      productId: { $in: productIds },
      isDeleted: false,
    }).select("productId multimediaImage").sort({order: -1});

    const productImageMap = multimediaImages.reduce((acc, image) => {
      acc[image.productId.toString()] = image.multimediaImage;
      return acc;
    }, {});

    // Map the products to include image URLs and selected fields
    const mappedProducts = [];

    for (let product of products) {
      const productImageUrl = productImageMap[product._id.toString()]
        ? `multimediaImages/${productImageMap[product._id.toString()]}`
        : null;

      // Get the average rating and review count for the product
      const { averageRating, reviewCount } = await Review.getAverageRating(product._id);

      // Push the formatted product data with ratings
      mappedProducts.push({
        _id: product._id,
        productName: product.productName,
        sku: product.sku,
        showOnHomePage: product.showOnHomePage,
        price: product.price,
        oldPrice: product.oldPrice,
        searchEngineFriendlyPageName: product.searchEngineFriendlyPageName,
        productImageUrl, // Add product image URL
        averageRating, // Add average rating
        reviewCount, // Add total review count
      });
    }

    // Respond with the formatted data
    responseHandler.successResponse(res, "GetAllDataSuccess", mappedProducts);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};



exports.getPagesData = async (req, res) => {
  try {
    const { systemName = "" } = req.query;

    const systemNameQuery =
    systemName.trim() !== ""
        ? { systemName:systemName}
        : {};

    const query = {
      isDeleted: false,
      status: 1,
      ...systemNameQuery
    };

    const options = {
      sort: { order: 1 },
      query,
    };
    const pages = await Pages.findOneData(options);

    responseHandler.successResponse(res, "GetAllDataSuccess", pages);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};







exports.getSliderCurrentAllData = async (req, res) => {
  try {
    const currentDate = new Date();

    // Query to fetch images when startDate or endDate is null, or within the valid date range
    const query = {
      isDeleted: false,
      status: 1,
      $or: [
        { startDate: null }, // Include images where startDate is null
        { endDate: null }, // Include images where endDate is null
        { 
          startDate: { $lte: currentDate }, 
          endDate: { $gte: currentDate } 
        } // Include images within the date range
      ]
    };

    const options = {
      sort: { order: 1 },
      query,
    };

    // Fetch data using the common getAll method
    const sliders = await Slider.getData(options);

    const mappedSlider = sliders.map((subslider) => ({
      ...subslider._doc,
      sliderImage: `sliderImages/${subslider.sliderImage}`,
      backgroundImage: `backgroundImages/${subslider.backgroundImage}`,
    }));

    // Respond with formatted data
    responseHandler.successResponse(res, "GetAllDataSuccess", mappedSlider);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.addNewsLetter = async (req, res) => {
  try {
    const { email } = req.body;

    const existingEmail = await NewsLetter.findOne({ email });

    if (existingEmail) {
      return responseHandler.errorResponse(res, "AlreadyExist");
    }

    const newsletter = await NewsLetter.create({ email });

    responseHandler.successResponse(res, 'Success', newsletter);
  } catch (err) {
    responseHandler.errorResponse(res, "InternalServerError", err.message);
  }
};