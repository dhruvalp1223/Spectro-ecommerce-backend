const Product = require('../../models/Product');
const ProductAttributeMapping = require('../../models/ProductAttributeMapping');
const ProductAttributePredefinedValueMapping = require('../../models/ProductAttributeValueMapping');
const SpecificationAttribute = require('../../models/SpecificationAttribute');
const SpecificationAttributeOption = require('../../models/SpecificationAttributeOption');
const SpecificationAttributeMapping = require('../../models/SpecificationAttributeMapping');
const SpecificationAttributeGroup = require('../../models/SpecificationAttributeGroup');
const CategoryProduct = require('../../models/CategoryProducts');
const ManufacturerProduct = require('../../models/ManufacturerProducts');
const Category = require('../../models/Category');
const MultimediaImage = require('../../models/MultiMediaImage');
const MultimediaVideo = require('../../models/MultiMediaVideo');
const ProductInventory = require('../../models/ProductInventory');
const ProductTag = require('../../models/ProductTag');
const Review = require('../../models/Review');
const ProductAttribute = require('../../models/ProductAttribute');
const Manufacturer = require('../../models/Manufacturer');
const responseHandler = require('../../utils/responseHandler');
const RelatedProduct = require('../../models/RelatedProduct');
const Customer = require('../../models/Customer');
const mongoose = require("mongoose");

exports.getProductDetails = async (req, res) => {
  try {
    console.log('params:', req.params);

    const productId = req.params.id;

    console.log('productId:', productId);
    // Fetch main product details
    const product = await Product.findById(productId)
      .select("-__v -isDeleted -createdAt -updatedAt -status")
      .lean();

    if (!product) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    const rating = await Review.getAverageRating(productId);

    // Fetch manufacturer names
    const manufacturerQuery = { _id: { $in: product.manufacturerId }, isDeleted: false, status: 1 };
    const manufacturers = await Manufacturer.getData({
      sort: { order: 1 },
      query: manufacturerQuery,
    });
    const manufacturerNames = manufacturers.map(manufacturer => manufacturer.manufacturerName);


    // Fetch product tag names
    // const productTags = await ProductTag.find({ _id: { $in: product.productTagId }, isDeleted: false, status: 1 })
    //   .select("tagName -_id")
    //   .lean();
    const productTagQuery =  { _id: { $in: product.productTagId }, isDeleted: false, status: 1 };
    const productTags = await ProductTag.getData({
        sort: { createdAt: -1 },
        query: productTagQuery,
      });
    const productTagNames = productTags.map(tag => tag.tagName);

//defalut query
    const defaultQuery = {
      productId,
      isDeleted: false,
      status: 1
    };

    // Fetch multimedia images
    const multimediaImages = await MultimediaImage.getData({
      sort: { order: 1 },
      query: defaultQuery,
    });

    const multimediaImagesWithPath = multimediaImages.map(image => (image ? {
      ...image,
      multimediaImage: `multimediaImages/${image.multimediaImage}`,
    } : null)).filter(image => image);

    // Fetch multimedia videos
      const multimediaVideos = await MultimediaVideo.getData({
        sort: { order: 1 },
        query: defaultQuery,
      });
    // Fetch product inventory details
    const productInventory = await ProductInventory.findOne({ productId })
      .select("-__v -productId -_id")
      .lean();

    // Fetch ProductAttributeMappings
    const attributeMappings = await ProductAttributeMapping.find({ productId, isDeleted: false, status: 1 })
      .select("-__v -createdAt -updatedAt -isDeleted -status")
      .lean();
    const attributeIds = attributeMappings.map(attr => attr.productAttributeId);

    // Fetch ProductAttributes
    const productAttributes = await ProductAttribute.find({ _id: { $in: attributeIds }, isDeleted: false, status: 1 })
      .select("-__v -isDeleted -createdAt -updatedAt -status")
      .lean();

    // Fetch Predefined Value Mappings for AttributeMappings
    const predefinedValueMappings = await ProductAttributePredefinedValueMapping.find({
      productAttributeMappingId: { $in: attributeMappings.map(attr => attr._id) }, isDeleted: false, status: 1
    })
      .select("-__v -createdAt -updatedAt -isDeleted -status")
      .lean();

    // Map AttributeMappings with corresponding attributes
    const mappedAttributeMappings = attributeMappings.map(attr => {
      const productAttribute = productAttributes.find(pa => pa._id && pa._id.toString() === attr.productAttributeId?.toString());
      return {
        ...attr,
        productAttributeName: productAttribute ? productAttribute.productAttributeName : null,
        predefinedValues: predefinedValueMappings.filter(pv => pv.productAttributeMappingId?.toString() === attr._id?.toString()),
      };
    });

    // Fetch SpecificationAttributeMappings
    const SpecificationAttributeMappingQuery= {
      showOnProductPage:true,
      productId,
      isDeleted: false,
      status: 1
    };
    const specificationAttributes = await SpecificationAttributeMapping.getData({
      sort: { order: 1 },
      query: SpecificationAttributeMappingQuery,
    });

    // Fetch SpecificationAttribute and Options
    const specificationAttributeIds = specificationAttributes.map(sa => sa.specificationAttributeId);
    const specAttributes = await SpecificationAttribute.find({ _id: { $in: specificationAttributeIds } })
      .select("specificationAttributeName ")
      .lean();
    const specOptions = await SpecificationAttributeOption.find({
      specificationAttributeId: { $in: specificationAttributeIds }, isDeleted: false, status: 1
    })
      .select("specificationAttributeOptionName specificationAttributeId ")
      .lean();

    // Map SpecificationAttributes with only the selected option name
    const mappedSpecificationAttributes = specificationAttributes.map(specAttr => {
      const attribute = specAttributes.find(sa => sa._id && sa._id.toString() === specAttr.specificationAttributeId?.toString());

      // Get the selected option's name based on the specificationAttributeOptionId

      const selectedOption = specOptions.find(opt => opt._id.toString() === specAttr.specificationAttributeOptionId?.toString());
      return {
        ...specAttr,
        specificationAttributeName: attribute ? attribute.specificationAttributeName : null,
        specificationAttributeOptionName: selectedOption ? selectedOption.specificationAttributeOptionName : null, // Only return the selected option's name
      };
    });

    // Combine all fetched data into a single response object
    const productDetails = {
      ...product,
      ...rating,
      ...productInventory,
      manufacturerNames,
      productTagNames,
      multimedia: {
        multimediaImages: multimediaImagesWithPath,
        multimediaVideos: multimediaVideos,
      },
      productAttributeMappings: mappedAttributeMappings,
      specificationAttributes: mappedSpecificationAttributes,
    };

    // Send success response
    responseHandler.successResponse(res, "Success", productDetails);
  } catch (error) {
    // Handle any errors
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// exports.getProductDetails = async (req, res) => {
//   try {
//     const { seoName } = req.params;

//     // Fetch main product details
//     const product = await Product.findOne({searchEngineFriendlyPageName:seoName})
//       .select("-__v -isDeleted -createdAt -updatedAt -status -createdBy -updatedBy")
//       .lean();

//       let productId = product._id;

//     if (!product) {
//       return responseHandler.errorResponse(res, "NotFound");
//     }

//     const rating = await Review.getAverageRating(productId);

//     // Fetch categories related to the product using the categoryProduct model
//     const categoryProducts = await CategoryProduct.find({ productId: productId, isDeleted: false });

//     // Extract category IDs
//     const categoryIds = categoryProducts.map(categoryProduct => categoryProduct.categoryId).filter(Boolean);
//     const categories = await Category.find({ _id: { $in: categoryIds } });

//     // Extract category names from the fetched categories
//     const categoryNames = categories.map(category => category.categoryName);


//     // Fetch manufacturers related to the product using the manufacturerProduct model
//     const manufacturerProducts = await ManufacturerProduct.find({ productId: productId, isDeleted: false });

//     // Extract category IDs
//     const manufacturerIds = manufacturerProducts.map(manufacturerProduct => manufacturerProduct.manufacturerId).filter(Boolean);
//     const manufactuerers = await Manufacturer.find({ _id: { $in: manufacturerIds } });
//     const manufacturerNames = manufactuerers.map(manufacturer => manufacturer.manufacturerName);


//     // Fetch product tag names
//     // const productTags = await ProductTag.find({ _id: { $in: product.productTagId }, isDeleted: false, status: 1 })
//     //   .select("tagName -_id")
//     //   .lean();
//     const productTagQuery = { _id: { $in: product.productTagId }, isDeleted: false, status: 1 };
//     const productTags = await ProductTag.getData({
//       sort: { createdAt: -1 },
//       query: productTagQuery,
//     });
//     const productTagNames = productTags.map(tag => tag.tagName);

//     //defalut query
//     const defaultQuery = {
//       productId,
//       isDeleted: false,
//       status: 1
//     };

//     // Fetch multimedia images
//     const multimediaImages = await MultimediaImage.getData({
//       sort: { order: 1 },
//       query: defaultQuery,
//     });

//     const multimediaImagesWithPath = multimediaImages.map(image => (image ? {
//       ...image,
//       multimediaImage: `multimediaImages/${image.multimediaImage}`,
//     } : null)).filter(image => image);

//     // Fetch multimedia videos
//     const multimediaVideos = await MultimediaVideo.getData({
//       sort: { order: 1 },
//       query: defaultQuery,
//     });
//     // Fetch product inventory details
//     const productInventory = await ProductInventory.findOne({ productId })
//       .select("-__v -productId -_id")
//       .lean();

//     // Fetch ProductAttributeMappings
//     const attributeMappings = await ProductAttributeMapping.find({ productId, isDeleted: false, status: 1 })
//       .select("-__v -createdAt -updatedAt -isDeleted -createdBy -updatedBy -status").sort({ order: 1 })
//       .lean();
//     const attributeIds = attributeMappings.map(attr => attr.productAttributeId);

//     // Fetch ProductAttributes
//     const productAttributes = await ProductAttribute.find({ _id: { $in: attributeIds }, isDeleted: false, status: 1 })
//       .select("-__v -isDeleted -createdAt -updatedAt -createdBy -updatedBy -status")
//       .lean();

//       const predefinedValueMappings = await ProductAttributePredefinedValueMapping.find({
//         productAttributeMappingId: { $in: attributeMappings.map(attr => attr._id) },
//         isDeleted: false,
//         status: 1
//       })
//       .select("-__v -createdAt -createdBy -updatedBy -updatedAt -isDeleted -status")
//       .sort({ order: 1 })
//       .lean();
      
//       // Flatten all pictureIds from the mappings
//       const allPictureIds = predefinedValueMappings.flatMap(mapping => mapping.pictureIds || []);
      
//       // Fetch images manually from MultiMediaImage model
//       const images = await MultimediaImage.find({ _id: { $in: allPictureIds } })
//         .select("_id multimediaImage")
//         .lean();
      
//       // Create a lookup map for fast access
//       const imageMap = new Map(images.map(img => [img._id.toString(), img.multimediaImage]));
      
//       // Add picturePaths to each mapping
//       predefinedValueMappings.forEach(mapping => {
//         if (mapping.pictureIds && mapping.pictureIds.length > 0) {
//           mapping.picturePaths = mapping.pictureIds
//             .map(id => imageMap.get(id.toString()))
//             .filter(Boolean) // remove undefined
//             .map(imgName => `multimediaImages/${imgName}`);
//         } else {
//           mapping.picturePaths = [];
//         }
//       });


//     // Map AttributeMappings with corresponding attributes
//     const mappedAttributeMappings = attributeMappings.map(attr => {
//       const productAttribute = productAttributes.find(pa => pa._id && pa._id.toString() === attr.productAttributeId?.toString());
//       return {
//         ...attr,
//         productAttributeName: productAttribute ? productAttribute.productAttributeName : null,
//         predefinedValues: predefinedValueMappings.filter(pv => pv.productAttributeMappingId?.toString() === attr._id?.toString()),
//       };
//     });

//     // Fetch SpecificationAttributeMappings
//     const specificationAttributes = await SpecificationAttributeMapping.find({
//       showOnProductPage: true,
//       productId,
//       isDeleted: false,
//       status: 1
//     }).lean();

//     // Fetch SpecificationAttribute and Options
//     const specificationAttributeIds = specificationAttributes.map(sa => sa.specificationAttributeId);
//     const specAttributes = await SpecificationAttribute.find({ _id: { $in: specificationAttributeIds } })
//       .select("specificationAttributeName specificationAttributeGroupId")
//       .lean();

//     // Fetch Specification Attribute Groups
//     const specificationGroupIds = [...new Set(specAttributes.map(attr => attr.specificationAttributeGroupId).filter(Boolean))];
//     const specGroups = await SpecificationAttributeGroup.find({ _id: { $in: specificationGroupIds } })
//       .select("specificationAttributeGroupName")
//       .lean();

//     // Fetch Specification Attribute Options
//     const specOptions = await SpecificationAttributeOption.find({
//       specificationAttributeId: { $in: specificationAttributeIds },
//       isDeleted: false,
//       status: 1
//     })
//       .select("specificationAttributeOptionName _id specificationAttributeId")
//       .lean();

//     // Map Specification Attributes into Groups
//     const groupedSpecificationAttributes = specGroups.map(group => {
//       const attributesInGroup = specAttributes
//         .filter(attr => attr.specificationAttributeGroupId?.toString() === group._id.toString())
//         .map(attr => {
//           const specMapping = specificationAttributes.find(sa => sa.specificationAttributeId?.toString() === attr._id.toString());
//           const selectedOption = specOptions.find(opt => opt._id.toString() === specMapping?.specificationAttributeOptionId?.toString());

//           return {
//             specificationAttributeId: attr._id,
//             specificationAttributeName: attr.specificationAttributeName,
//             specificationAttributeOptionName: selectedOption ? selectedOption.specificationAttributeOptionName : null,
//             specificationAttributeValue: specMapping?.specificationAttributeValue || null,
//             allowFiltering: specMapping?.allowFiltering || false,
//             showOnProductPage: specMapping?.showOnProductPage || false
//           };
//         });

//       return {
//         specificationAttributeGroupId: group._id,
//         specificationAttributeGroupName: group.specificationAttributeGroupName,
//         attributes: attributesInGroup
//       };
//     });


//     // Combine all fetched data into a single response object
//     const productDetails = {
//       ...product,
//       ...rating,
//       ...productInventory,
//       categoryNames,
//       manufacturerNames,
//       productTagNames,
//       multimedia: {
//         multimediaImages: multimediaImagesWithPath,
//         multimediaVideos: multimediaVideos,
//       },
//       productAttributeMappings: mappedAttributeMappings,
//       specificationAttributes: groupedSpecificationAttributes,
//     };

//     // Send success response
//     responseHandler.successResponse(res, "Success", productDetails);
//   } catch (error) {
//     // Handle any errors
//     responseHandler.errorResponse(res, "InternalServerError", error.message);
//   }
// };


exports.getSpecificationByAttributeValue = async (req, res) => {
  try {
    const { seoProductName, productAttributeValueMappingId } = req.query;

    
    const productData = await Product.findOne({searchEngineFriendlyPageName : seoProductName});

    let productId = productData._id;
    
    let query = { showOnProductPage:true, productId, isDeleted: false }
    if (productAttributeValueMappingId) {
      query.$or = [
        { productAttributeValueMappingId }, // Matches provided value
        { productAttributeValueMappingId: null } // Includes general images for the product
      ];
    }
    // Fetch SpecificationAttributeMappings
    const specificationAttributes = await SpecificationAttributeMapping.find(query).lean();

    // console.log();

    // Fetch SpecificationAttribute and Options
    const specificationAttributeIds = specificationAttributes.map(sa => sa.specificationAttributeId);
    const specAttributes = await SpecificationAttribute.find({ _id: { $in: specificationAttributeIds } })
      .select("specificationAttributeName specificationAttributeGroupId")
      .lean();

    // Fetch Specification Attribute Groups
    const specificationGroupIds = [...new Set(specAttributes.map(attr => attr.specificationAttributeGroupId).filter(Boolean))];
    const specGroups = await SpecificationAttributeGroup.find({ _id: { $in: specificationGroupIds } })
      .select("specificationAttributeGroupName")
      .lean();

    // Fetch Specification Attribute Options
    const specOptions = await SpecificationAttributeOption.find({
      specificationAttributeId: { $in: specificationAttributeIds },
      isDeleted: false,
      status: 1,
    })
      .select("specificationAttributeOptionName _id specificationAttributeId")
      .lean();

    // Grouping Specification Attributes
    const groupedSpecificationAttributes = specGroups.map(group => {
      const attributesInGroup = specAttributes
        .filter(attr => attr.specificationAttributeGroupId?.toString() === group._id.toString())
        .map(attr => {
          const specMapping = specificationAttributes.find(sa => sa.specificationAttributeId?.toString() === attr._id.toString());
          const selectedOption = specOptions.find(opt => opt._id.toString() === specMapping?.specificationAttributeOptionId?.toString());

          return {
            specificationAttributeId: attr._id,
            specificationAttributeName: attr.specificationAttributeName,
            specificationAttributeOptionName: selectedOption ? selectedOption.specificationAttributeOptionName : null,
            specificationAttributeValue: specMapping?.specificationAttributeValue || null,
            allowFiltering: specMapping?.allowFiltering || false,
            showOnProductPage: specMapping?.showOnProductPage || false,
          };
        });

      return {
        specificationAttributeGroupId: group._id,
        specificationAttributeGroupName: group.specificationAttributeGroupName,
        attributes: attributesInGroup,
      };
    });

    responseHandler.successResponse(res, "Success", groupedSpecificationAttributes);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getProductMultiMediaImage = async (req, res) => {
  try {
    const { productId, productAttributeValueMappingId } = req.query;

    let query = { productId, isDeleted: false };

    // Modify the query to include images where productAttributeValueMappingId is either the given value or null
    if (productAttributeValueMappingId) {
      query.$or = [
        { productAttributeValueMappingId }, // Matches provided value
        { productAttributeValueMappingId: null } // Includes general images for the product
      ];
    }
    const multiMediaImages = await MultimediaImage.getData({
      sort: { order: 1 },
      query
    });

    const getDatas = multiMediaImages.map((data) => ({
      ...data,
      multimediaImage: data.multimediaImage
        ? `multimediaImages/${data.multimediaImage}`
        : null,
    }));

    // Return success response with transformed data
    responseHandler.successResponse(res, "GetAllDataSuccess", getDatas);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};




exports.getRecalculatedProductDetails = async (req, res) => {
  try {
    const { productId, selectedValuesId } = req.query; // Selected product attribute values (optional)

    // Fetch the main product details
    const product = await Product.findById(productId).lean();
    if (!product) {
      return responseHandler.errorResponse(res, "NotFound");
    }

    // Fetch ProductAttributeMappings for the product
    const attributeMappings = await ProductAttributeMapping.find({ productId, isDeleted: false, status: 1 })
      .lean();

    // Fetch predefined values for attribute mappings
    const predefinedValueMappings = await ProductAttributePredefinedValueMapping.find({
      productAttributeMappingId: { $in: attributeMappings.map(attr => attr._id) },
    }).lean();

    let basePrice = product.price || 0; // Default base price
    let adjustedPrice = basePrice;
    let weightAdjustment = 0;
    const enabledAttributeMappingIds = [];
    const disabledAttributeMappingIds = [];
    const pictureIds = [];
    let freeShipping = product.freeShipping || false;

    // Recalculate price and other fields
    predefinedValueMappings.forEach(value => {
      const isSelected = selectedValuesId?.includes(value._id.toString());
      if (isSelected) {
        adjustedPrice += value.priceAdjustment || 0;
        weightAdjustment += value.weightAdjustment || 0;

        if (value.pictureIds?.length) {
          pictureIds.push(...value.pictureIds);
        }

        if (value.freeShipping) {
          freeShipping = true;
        }
        enabledAttributeMappingIds.push(value.productAttributeMappingId);
      } else {
        disabledAttributeMappingIds.push(value.productAttributeMappingId);
      }
    });

    // Format the response
    const recalculatedDetails = {
      productId,
      basePrice: `${basePrice.toFixed(2)}`,
      price: `${adjustedPrice.toFixed(2)}`,
      freeShipping,
      pictureIds,
      enabledAttributeMappingIds,
      disabledAttributeMappingIds,
      stockAvailability: product.stockAvailability || "",
      sku: product.sku || "",
      mpn: product.mpn || null,
      gtIn: product.gtIn || null,
      pictureDefaultSizeUrl: product.pictureDefaultSizeUrl || "",
      pictureFullSizeUrl: product.pictureFullSizeUrl || "",
      message: null, // Customize if needed
    };

    responseHandler.successResponse(res, 'Success', recalculatedDetails)

  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.addReview = async (req, res) => {
  try {
    const { customerId, productId, rating, title, description } = req.body;

    // Validate required fields
    if (!customerId || !productId || !rating) {
      return responseHandler.errorResponse(res, "BadRequest"
      );
    }

    // Additional validation for rating value
    if (rating < 1 || rating > 5) {
      return responseHandler.errorResponse(
        res,
        "BadRequest"
      );
    }

    // Check if the customer has already reviewed the product
    const existingReview = await Review.findOne({ customerId, productId });
    if (existingReview) {
      return responseHandler.errorResponse(
        res,
        "AlreadyExists"
      );
    }

    const newReview = new Review.createNew({
      customerId,
      productId,
      rating,
      title,
      description
    });

    const savedReview = await newReview.save();
    responseHandler.successResponse(res, "Success", savedReview);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};

// Helper function to fetch product images
const fetchProductImages = async (productIds) => {
  const multimediaImages = await MultimediaImage.find({
    productId: { $in: productIds },
    isDeleted: false,
  }).select("productId multimediaImage");

  return multimediaImages.reduce((acc, image) => {
    acc[image.productId.toString()] = `multimediaImages/${image.multimediaImage}`;
    return acc;
  }, {});
};

exports.getRelatedProducts = async (req, res) => {
  try {
    const { productId } = req.query;

    if (!productId) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const query = { productId, isDeleted: false, status: 1 };

    // Fetch related products
    const relatedProducts = await RelatedProduct.getData({
      sort: { order: 1 },
      query,
    });

    const relatedProductIds = relatedProducts.map(rp => rp.relatedProductId.toString());

    const products = await Product.find(
      { _id: { $in: relatedProductIds } },
      "productName sku showOnHomePage price oldPrice searchEngineFriendlyPageName"
    );


    // Fetch the product images
    const productImageMap = await fetchProductImages(relatedProductIds);

    // Map the related products with their full details
    const result = await Promise.all(relatedProducts.map(async rp => {
      const relatedProduct = products.find(product => product._id.toString() === rp.relatedProductId.toString());

      // Skip if no product is found
      if (!relatedProduct) return null;

      const productImageUrl = productImageMap[relatedProduct._id.toString()] || null;

      // Assuming averageRating and reviewCount are calculated similarly
      const { averageRating, reviewCount } = await Review.getAverageRating(relatedProduct._id);

      return {
        _id: relatedProduct._id,
        productName: relatedProduct.productName,
        sku: relatedProduct.sku,
        showOnHomePage: relatedProduct.showOnHomePage,
        price: relatedProduct.price,
        oldPrice: relatedProduct.oldPrice,
        searchEngineFriendlyPageName: relatedProduct.searchEngineFriendlyPageName,
        productImageUrl,
        averageRating,
        reviewCount,
      };
    }));

    // Filter out any null values (if any related product wasn't found)
    const filteredResult = result.filter(item => item !== null);

    // Respond with the related products data
    responseHandler.successResponse(res, "GetAllDataSuccess", filteredResult);
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.getAllReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    // Ensure productId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return responseHandler.errorResponse(res, "InvalidRequest");
    }

    const { averageRating, reviewCount } = await Review.getAverageRating(productId);

    const reviews = await Review.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(productId),
          isDeleted: false,
          status: 1,
        },
      },
      {
        $lookup: {
          from: 'customer',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customerDetails',
        },
      },
      {
        $unwind: '$customerDetails',
      },
      {
        $project: {
          _id: 0,
          firstName: '$customerDetails.firstName',
          lastName: '$customerDetails.lastName',
          rating: 1,
          title: 1,
          description: 1,
          createdAt: 1,
        },
      },
      { $sort: { createdAt: -1 } }, // Sort by createdAt in descending order
    ]);

    // Get counts of each rating
    const ratingCounts = await Review.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(productId),
          isDeleted: false,
          status: 1,
        },
      },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
        },
      },
    ]);

    // Organize rating counts into a consistent structure
    const ratingSummary = {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
    };

    ratingCounts.forEach((item) => {
      ratingSummary[item._id] = item.count;
    });

    responseHandler.successResponse(res, 'GetAllDataSuccess', {
      averageRating,
      reviewCount,
      ratingSummary,
      reviews,
    });
  } catch (error) {
    responseHandler.errorResponse(res, 'InternalServerError', error.message);
  }
};


