const express = require("express");
const mongoose = require("mongoose");
const Product = require("../../models/Product");
const ProductTag = require("../../models/ProductTag");
const ProductInventory = require("../../models/ProductInventory");
const MultiMediaImage = require("../../models/MultiMediaImage");
const Warehouses = require("../../models/Warehouses");

const responseHandler = require("../../utils/responseHandler");
const Category = require('../../models/Category');
const Manufacturer = require('../../models/Manufacturer');
const CategoryProduct = require("../../models/CategoryProducts");
const ManufacturerProduct = require("../../models/ManufacturerProducts");




exports.addProduct = async (req, res) => {
    try {
        const body = req.body;

        // Process product tags
        const productTags = body.productTags || [];
        const productTagIds = await Promise.all(
            productTags.map(async (tagName) => {
                let tag = await ProductTag.findOne({ tagName });
                if (!tag) {
                    tag = new ProductTag({ tagName });
                    tag = await tag.save();
                }
                return tag._id;
            })
        );

        // Create inventory
        const inventoryData = {
            inventoryMethod: body.inventoryMethod,
            stockQuantity: body.stockQuantity,
            wareHouse: body.wareHouse,
            multiWareHouse: body.multiWareHouse,
            multipleWareHouses: body.multipleWareHouses,
            displayAvailability: body.displayAvailability,
            displayStockQuantity: body.displayStockQuantity,
            minimumStockQuantity: body.minimumStockQuantity,
            lowStockActivity: body.lowStockActivity,
            notifyForQtyBelow: body.notifyForQtyBelow,
            backOrders: body.backOrders,
            allowBackInStockSubscription: body.allowBackInStockSubscription,
            productAvailabilityRange: body.productAvailabilityRange,
            minimumCartQty: body.minimumCartQty,
            maximumCartQty: body.maximumCartQty,
            allowedQuantities: body.allowedQuantities,
            notReturnable: body.notReturnable,
            allowedOnlyExistingAttributeCombinations: body.allowedOnlyExistingAttributeCombinations,
        };
        const savedInventory = await ProductInventory.createNew(inventoryData);

        // Create product
        const productData = {
            productName: body.productName,
            shortDescription: body.shortDescription,
            fullDescription: body.fullDescription,
            showOnHomePage: body.showOnHomePage,
            order: body.order,
            price: body.price,
            productTagId: productTagIds,

            // sku: body.sku,
            // published: body.published,
            // gtIn: body.gtIn,
            // manufacturerPartNumber: body.manufacturerPartNumber,
           
            // productType: body.productType,
            // productTemplate: body.productTemplate,
            // visibleIndividually: body.visibleIndividually,
            // customerRoleId: body.customerRoleId,
            // vendor: body.vendor,
            // requireOtherProducts: body.requireOtherProducts,
            // allowCustomerReview: body.allowCustomerReview,
            // displayOnlyUploadedImageAttributeCombination: body.displayOnlyUploadedImageAttributeCombination,
            // availableStartDate: body.availableStartDate,
            // availableEndDate: body.availableEndDate,
            // markAsNew: body.markAsNew,
            // markAsNewStartDate: body.markAsNewStartDate,
            // markAsNewEndDate: body.markAsNewEndDate,
            // adminComment: body.adminComment,
            // oldPrice: body.oldPrice,
            // productCost: body.productCost,
            // disableBuyButton: body.disableBuyButton,
            // disableWishListButton: body.disableWishListButton,
            // availablePreOrder: body.availablePreOrder,
            // preOrderAvailabilityStartDate: body.preOrderAvailabilityStartDate,
            // callForPrice: body.callForPrice,
            // customerEnterPrice: body.customerEnterPrice,
            // customerMinimumAmount: body.customerMinimumAmount,
            // customerMaximumAmount: body.customerMaximumAmount,
            // basePriceEnabled: body.basePriceEnabled,
            // basePriceAmountInProduct: body.basePriceAmountInProduct,
            // basePriceUnitOfProduct: body.basePriceUnitOfProduct,
            // basePriceReferenceAmount: body.basePriceReferenceAmount,
            // basePriceReferenceUnit: body.basePriceReferenceUnit,
            // discounts: body.discounts,
            // taxExempt: body.taxExempt,
            // taxCategoryId: body.taxCategoryId,
            // shippingEnabled: body.shippingEnabled,
            // shippingWeight: body.shippingWeight,
            // shippingLength: body.shippingLength,
            // shippingWidth: body.shippingWidth,
            // shippingHeight: body.shippingHeight,
            // freeShipping: body.freeShipping,
            // shipSeparately: body.shipSeparately,
            // additionalShippingCharge: body.additionalShippingCharge,
            // deliveryDate: body.deliveryDate,
            searchEngineFriendlyPageName: body.searchEngineFriendlyPageName?.trim() || body.productName,
            metaTitle: body.metaTitle,
            metaKeywords: body.metaKeywords,
            metaDescription: body.metaDescription,
            createdBy: req.user.id,
        };

        const savedProduct = await Product.createNew(productData);

        // Update inventory with product reference
        savedInventory.productId = savedProduct._id;
        await savedInventory.save();

        // Add category relationships using CategoryProduct model
        const categoryIds = body.categoryId || []; // Expecting an array of category IDs
        const categoryProducts = await Promise.all(
            categoryIds.map(async (categoryId) => {
                const categoryProductData = {
                    productId: savedProduct._id,
                    categoryId: categoryId,
                    createdBy: req.user.id,
                };
                return await CategoryProduct.createNew(categoryProductData);
            })
        );

        // Add manufacturer relationships using ManufacturerProduct model
        const manufacturerIds = body.manufacturerId || []; // Expecting an array of manufacturer IDs
        const manufacturerProducts = await Promise.all(
            manufacturerIds.map(async (manufacturerId) => {
                const manufacturerProductData = {
                    productId: savedProduct._id,
                    manufacturerId: manufacturerId,
                    createdBy: req.user.id,
                };
                return await ManufacturerProduct.createNew(manufacturerProductData);
            })
        );

        responseHandler.successResponse(res, 'AddSuccess', {
            savedProduct,
            savedInventory,
            manufacturerProducts,
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




exports.updateProduct = async (req, res) => {
    try {
        const productId = req.body.id;
        const body = req.body;

        // Handle product tags
        const productTags = body.productTags || [];
        const productTagIds = await Promise.all(
            productTags.map(async (tagName) => {
                let tag = await ProductTag.findOne({ tagName });
                if (!tag) {
                    tag = new ProductTag({ tagName });
                    tag = await tag.save();
                }
                return tag._id;
            })
        );

        // Update product fields
        const productUpdates = {
            productName: body.productName,
            shortDescription: body.shortDescription,
            fullDescription: body.fullDescription,
            productTagId: productTagIds,
            showOnHomePage: body.showOnHomePage,
            order: body.order,
            price: body.price,
            searchEngineFriendlyPageName: body.searchEngineFriendlyPageName?.trim() || body.productName,
            metaTitle: body.metaTitle,
            metaKeywords: body.metaKeywords,
            metaDescription: body.metaDescription,
            updatedBy: req.user.id,
            // sku: body.sku,
            // published: body.published,
            // gtIn: body.gtIn,
            // manufacturerPartNumber: body.manufacturerPartNumber,
            // productType: body.productType,
            // productTemplate: body.productTemplate,
            // visibleIndividually: body.visibleIndividually,
            // customerRoleId: body.customerRoleId,
            // vendor: body.vendor,
            // requireOtherProducts: body.requireOtherProducts,
            // allowCustomerReview: body.allowCustomerReview,
            // displayOnlyUploadedImageAttributeCombination: body.displayOnlyUploadedImageAttributeCombination,
            // availableStartDate: body.availableStartDate,
            // availableEndDate: body.availableEndDate,
            // markAsNew: body.markAsNew,
            // markAsNewStartDate: body.markAsNewStartDate,
            // markAsNewEndDate: body.markAsNewEndDate,
            // adminComment: body.adminComment,
            // oldPrice: body.oldPrice,
            // productCost: body.productCost,
            // disableBuyButton: body.disableBuyButton,
            // disableWishListButton: body.disableWishListButton,
            // availablePreOrder: body.availablePreOrder,
            // preOrderAvailabilityStartDate: body.preOrderAvailabilityStartDate,
            // callForPrice: body.callForPrice,
            // customerEnterPrice: body.customerEnterPrice,
            // customerMinimumAmount: body.customerMinimumAmount,
            // customerMaximumAmount: body.customerMaximumAmount,
            // basePriceEnabled: body.basePriceEnabled,
            // basePriceAmountInProduct: body.basePriceAmountInProduct,
            // basePriceUnitOfProduct: body.basePriceUnitOfProduct,
            // basePriceReferenceAmount: body.basePriceReferenceAmount,
            // basePriceReferenceUnit: body.basePriceReferenceUnit,
            // discounts: body.discounts,
            // taxExempt: body.taxExempt,
            // taxCategoryId: body.taxCategoryId,
            // shippingEnabled: body.shippingEnabled,
            // shippingWeight: body.shippingWeight,
            // shippingLength: body.shippingLength,
            // shippingWidth: body.shippingWidth,
            // shippingHeight: body.shippingHeight,
            // freeShipping: body.freeShipping,
            // shipSeparately: body.shipSeparately,
            // additionalShippingCharge: body.additionalShippingCharge,
            // deliveryDate: body.deliveryDate,
        };

        const updatedProduct = await Product.updateById(productId, { ...productUpdates, updatedAt: Date.now() });

        // Update product inventory
        const inventoryUpdates = {
            inventoryMethod: body.inventoryMethod,
            stockQuantity: body.stockQuantity,
            wareHouse: body.wareHouse,
            multiWareHouse: body.multiWareHouse,
            multipleWareHouses: body.multipleWareHouses,
            displayAvailability: body.displayAvailability,
            displayStockQuantity: body.displayStockQuantity,
            minimumStockQuantity: body.minimumStockQuantity,
            lowStockActivity: body.lowStockActivity,
            notifyForQtyBelow: body.notifyForQtyBelow,
            backOrders: body.backOrders,
            allowBackInStockSubscription: body.allowBackInStockSubscription,
            productAvailabilityRange: body.productAvailabilityRange,
            minimumCartQty: body.minimumCartQty,
            maximumCartQty: body.maximumCartQty,
            allowedQuantities: body.allowedQuantities,
            notReturnable: body.notReturnable,
            allowedOnlyExistingAttributeCombinations: body.allowedOnlyExistingAttributeCombinations,
        };

        let productInventory = await ProductInventory.findOne({ productId });
        if (productInventory) {
            await ProductInventory.updateById(productInventory._id, { ...inventoryUpdates });
        }

         // **Fetch updated product inventory**
         productInventory = await ProductInventory.findOne({ productId });

        // const categoryIds = body.categoryId || []; 
        // await CategoryProduct.deleteMany({ productId });

        // // Add new category relationships
        // const categoryProducts = await Promise.all(
        //     categoryIds.map(async (categoryId) => {
        //         const categoryProductData = {
        //             productId: updatedProduct._id,
        //             categoryId: categoryId,
        //             createdBy: req.user.id,
        //         };
        //         return await CategoryProduct.createNew(categoryProductData);
        //     })
        // );

        // const manufacturerIds = body.manufacturerId || []; 
        // await ManufacturerProduct.deleteMany({ productId });

        // // Add new category relationships
        // const manufacturerProducts = await Promise.all(
        //     manufacturerIds.map(async (manufacturerId) => {
        //         const manufacturerProductData = {
        //             productId: updatedProduct._id,
        //             manufacturerId: manufacturerId,
        //             createdBy: req.user.id,
        //         };
        //         return await ManufacturerProduct.createNew(manufacturerProductData);
        //     })
        // );



        // Categories logic: Handle soft-delete and restore categories
        const categoryIds = body.categoryId || [];
        const existingCategoryProducts = await CategoryProduct.find({ productId });
        const existingCategoryIds = existingCategoryProducts.map(cp => cp.categoryId.toString());

        const newCategoryIds = categoryIds.filter(id => !existingCategoryIds.includes(id));
        const removeCategoryIds = existingCategoryIds.filter(id => !categoryIds.includes(id));

        // Soft delete unselected categories
        await CategoryProduct.updateMany(
            { productId, categoryId: { $in: removeCategoryIds } },
            { $set: { isDeleted: true, updatedBy: req.user.id, updatedAt: Date.now() } }
        );

        // Add new categories and restore previously deleted categories
        await Promise.all(
            categoryIds.map(async (categoryId) => {
                const existingCategory = await CategoryProduct.findOne({ productId, categoryId });

                if (existingCategory) {
                    if (existingCategory.isDeleted) {
                        // Restore the soft-deleted category
                        await CategoryProduct.findOneAndUpdate(
                            { _id: existingCategory._id },
                            { $set: { isDeleted: false, updatedBy: req.user.id, updatedAt: Date.now() } }
                        );
                    }
                } else {
                    // If it's a completely new category, add it
                    await CategoryProduct.create({
                        productId,
                        categoryId,
                        createdBy: req.user.id,
                        isDeleted: false, // Ensure new categories are not deleted
                        createdAt: Date.now(),
                        updatedAt: Date.now(),
                    });
                }
            })
        );

        // Soft delete unselected manufacturers and add new ones
        const manufacturerIds = body.manufacturerId || [];
        const existingManufacturerProducts = await ManufacturerProduct.find({ productId });
        const existingManufacturerIds = existingManufacturerProducts.map(mp => mp.manufacturerId.toString());

        const newManufacturerIds = manufacturerIds.filter(id => !existingManufacturerIds.includes(id));
        const removeManufacturerIds = existingManufacturerIds.filter(id => !manufacturerIds.includes(id));

        // Soft delete unselected manufacturers
        await ManufacturerProduct.updateMany(
            { productId, manufacturerId: { $in: removeManufacturerIds } },
            { $set: { isDeleted: true, updatedBy: req.user.id, updatedAt: Date.now() } }
        );

        // Add new manufacturers and restore previously deleted manufacturers
        // Restore or add manufacturers
        await Promise.all(
            manufacturerIds.map(async (manufacturerId) => {
                const existingManufacturer = await ManufacturerProduct.findOne({ productId, manufacturerId });

                if (existingManufacturer) {
                    if (existingManufacturer.isDeleted) {
                        // Restore the soft-deleted manufacturer
                        await ManufacturerProduct.findOneAndUpdate(
                            { _id: existingManufacturer._id },
                            { $set: { isDeleted: false, updatedBy: req.user.id, updatedAt: Date.now() } }
                        );
                    }
                } else {
                    // If it's a new manufacturer, add it
                    await ManufacturerProduct.create({
                        productId,
                        manufacturerId,
                        createdBy: req.user.id,
                        isDeleted: false, // Ensure new manufacturers are not marked as deleted
                        createdAt: Date.now(),
                        updatedAt: Date.now(),
                    });
                }
            })
        );


        responseHandler.successResponse(res, "UpdateSuccess", {
            product: updatedProduct,
            inventory: productInventory,
            // categoryProducts,
            // manufacturerProducts
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};






// exports.getAllProduct = async (req, res) => {
//     try {
//         const {
//             page = 1,
//             limit,
//             productName,
//             warehouseId,
//             productType,
//             categoryId,
//             published,
//             manufacturerId
//         } = req.query;

//         // Initialize the filter object
//         const filter = {};

//         // Apply search filters if query parameters are provided
//         if (productName) {
//             filter.productName = { $regex: productName, $options: 'i' }; // Case-insensitive search for product name
//         }
//         if (warehouseId) {
//             filter['inventory.wareHouse'] = new mongoose.Types.ObjectId(warehouseId); // Search by warehouse ID
//         }
//         if (productType) {
//             filter.productType = productType;
//         }
//         if (categoryId) {
//             filter.categoryId = {
//                 $in: Array.isArray(categoryId)
//                     ? categoryId.map(id => new mongoose.Types.ObjectId(id))
//                     : [new mongoose.Types.ObjectId(categoryId)]
//             };
//         }
//         if (published !== undefined) {
//             filter.published = published === 'true'; // Convert string to boolean
//         }
//         if (manufacturerId) {
//             filter.manufacturerId = {
//                 $in: Array.isArray(manufacturerId)
//                     ? manufacturerId.map(id => new mongoose.Types.ObjectId(id))
//                     : [new mongoose.Types.ObjectId(manufacturerId)]
//             };
//         }

//         // Pagination logic
//         const skip = (page - 1) * limit;

//         const products = await Product.find(filter)
//             .skip(skip)
//             .limit(limit)
//             .sort({ order: 1 })
//             .select('-__v -createdAt -updatedAt');

//         // Get unique productIds
//         const productIds = products.map(product => product._id);

//         // Fetch multimedia images for the products
//         const multimediaImages = await MultiMediaImage.find({
//             productId: { $in: productIds },
//             isDeleted: false
//         }).select('productId multimediaImage');

//         // Create a mapping of productId to multimediaImage
//         const productImageMap = multimediaImages.reduce((acc, image) => {
//             acc[image.productId.toString()] = image.multimediaImage;
//             return acc;
//         }, {});

//         // Get unique IDs for related entities like categories, manufacturers, tags, etc.
//         const categoryIds = [...new Set(products.flatMap(p => p.categoryId))];
//         const manufacturerIds = [...new Set(products.flatMap(p => p.manufacturerId))];
//         const tagIds = [...new Set(products.flatMap(p => p.productTagId))];

//         // Helper function to convert ids to ObjectIds
//         const toObjectIds = (ids) => ids ? Array.isArray(ids) ? ids.filter(id => mongoose.Types.ObjectId.isValid(id)).map(id => new mongoose.Types.ObjectId(id)) : [new mongoose.Types.ObjectId(ids)] : [];

//         const categoryObjectIds = toObjectIds(categoryIds);
//         const manufacturerObjectIds = toObjectIds(manufacturerIds);
//         const tagObjectIds = toObjectIds(tagIds);

//         const categories = await Category.find({ _id: { $in: categoryObjectIds } });
//         const manufacturers = await Manufacturer.find({ _id: { $in: manufacturerObjectIds } });
//         const tags = await ProductTag.find({ _id: { $in: tagObjectIds } });

//         // Get product inventory details from ProductInventory model using productId
//         const inventories = await ProductInventory.find({
//             productId: { $in: productIds } // Use productId for filtering
//         });

//         // Map the products and enrich them with related data
//         const mappedProducts = products.map(product => {
//             // Safely access category names
//             const categoryNames = categories
//                 .filter(category => product.categoryId?.includes(category._id.toString()))
//                 .map(category => category.categoryName);

//             // Safely access manufacturer names
//             const manufacturerNames = manufacturers
//                 .filter(manufacturer => product.manufacturerId?.includes(manufacturer._id.toString()))
//                 .map(manufacturer => manufacturer.manufacturerName);

//             // Safely access product tags
//             const productTags = tags
//                 .filter(tag => product.productTagId?.includes(tag._id.toString()))
//                 .map(tag => tag.tagName);

//             // Find the inventory data related to the current product
//             const inventory = inventories.find(inventory => inventory.productId.toString() === product._id.toString());
//             const inventoryData = inventory ? {
//                 inventoryMethod: inventory.inventoryMethod,
//                 stockQuantity: inventory.stockQuantity,
//                 wareHouse: inventory.wareHouse,
//                 multiWareHouse: inventory.multiWareHouse,
//                 multipleWareHouses: inventory.multipleWareHouses,
//                 displayAvailability: inventory.displayAvailability,
//                 displayStockQuantity: inventory.displayStockQuantity,
//                 minimumStockQuantity: inventory.minimumStockQuantity,
//                 lowStockActivity: inventory.lowStockActivity,
//                 notifyForQtyBelow: inventory.notifyForQtyBelow,
//                 backOrders: inventory.backOrders,
//                 allowBackInStockSubscription: inventory.allowBackInStockSubscription,
//                 productAvailabilityRange: inventory.productAvailabilityRange,
//                 minimumCartQty: inventory.minimumCartQty,
//                 maximumCartQty: inventory.maximumCartQty,
//                 allowedQuantities: inventory.allowedQuantities,
//                 notReturnable: inventory.notReturnable,
//                 allowedOnlyExistingAttributeCombinations: inventory.allowedOnlyExistingAttributeCombinations
//             } : null;

//             // Get the product image URL from the mapping
//             const productImageUrl = productImageMap[product._id.toString()]
//                 ? `multimediaImages/${productImageMap[product._id.toString()]}`
//                 : null;

//             return {
//                 ...product.toObject(),
//                 categoryNames,
//                 manufacturerNames,
//                 productTags,
//                 productImageUrl,  // Add product image URL
//                 ...inventoryData
//             };
//         });

//         // Count the total number of products for pagination
//         const totalRecords = await Product.countDocuments(filter);

//         // Send the response
//         responseHandler.successResponse(res, 'GetAllDataSuccess', {
//             products: mappedProducts,
//             totalRecords: totalRecords,
//             currentPage: parseInt(page),
//             totalPages: Math.ceil(totalRecords / limit),
//         });

//     } catch (error) {
//         responseHandler.errorResponse(res, "InternalServerError", error.message);
//     }
// };


exports.getAllProduct = async (req, res) => {
    try {
        const {
            page = 1,
            limit,
            productName,
            warehouseId,
            // productType,
            categoryId,
            status,
            manufacturerId
        } = req.query;

        // Initialize the filter object
        const filter = {};

        // Apply search filters if query parameters are provided
        if (productName) {
            filter.productName = { $regex: productName.trim(), $options: 'i' }; // Case-insensitive search for product name
        }
        if (warehouseId) {
            filter['inventory.wareHouse'] = new mongoose.Types.ObjectId(warehouseId); // Search by warehouse ID
        }
        // if (productType) {
        //     filter.productType = productType;
        // }
        if (status !== undefined) {
            filter.isDeleted = status === 'true'; // ✅ Correctly using the `status` query param
        }
        


        // Apply categoryId filter if provided
        if (manufacturerId) {
            let manufacturerIdsArray = Array.isArray(manufacturerId) ? manufacturerId : [manufacturerId];
            manufacturerIdsArray = manufacturerIdsArray.map(id => {
                // Validate and convert to ObjectId
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    throw new Error(`Invalid categoryId: ${id}`);
                }
                return new mongoose.Types.ObjectId(id);
            });

            // Get the products that belong to the given categoryIds
            const manufactuerProducts = await ManufacturerProduct.find({
                manufacturerId: { $in: manufacturerIdsArray }, isDeleted: false
            }).select('productId');

            const filteredProductIds = manufactuerProducts.map(cp => cp.productId);
            filter._id = { $in: filteredProductIds };  // Filter products by the categoryId
        }

        // Apply categoryId filter if provided
        if (categoryId) {
            let categoryIdsArray = Array.isArray(categoryId) ? categoryId : [categoryId];
            categoryIdsArray = categoryIdsArray.map(id => {
                // Validate and convert to ObjectId
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    throw new Error(`Invalid categoryId: ${id}`);
                }
                return new mongoose.Types.ObjectId(id);
            });

            // Get the products that belong to the given categoryIds
            const categoryProducts = await CategoryProduct.find({
                categoryId: { $in: categoryIdsArray }, isDeleted: false
            }).select('productId');

            const filteredProductIds = categoryProducts.map(cp => cp.productId);
            filter._id = { $in: filteredProductIds };  // Filter products by the categoryId
        }

        // Pagination logic
        const skip = (page - 1) * limit;

        // Fetch products based on filters
        const products = await Product.find(filter)
            .skip(skip)
            .limit(parseInt(limit))
            .select("-__v -createdAt -updatedAt -createdBy -updatedBy")
            .sort({ createdAt: -1 });

        // Fetch related data for the products
        const categoryMap = new Map();
        const manufacturerMap = new Map();
        const inventoryMap = new Map();
        const multimediaMap = new Map();

        // Fetch categories related to the products
        const categoryProducts = await CategoryProduct.find({
            productId: { $in: products.map(product => product._id) }
        }).select('-isDeleted -status');

        // console.log('categoryProducts',categoryProducts);
        
        const categoryIds = categoryProducts.map(cp => cp.categoryId);

        // Fetch category details from Category collection
        const categories = await Category.find({ _id: { $in: categoryIds } }).select('-__v -isDeleted -status');
        categories.forEach(category => {
            categoryMap.set(category._id.toString(), category.categoryName);
        });

        // Fetch categories related to the products
        const manufacturerProducts = await ManufacturerProduct.find({
            productId: { $in: products.map(product => product._id) }, isDeleted: false
        }).select('-isDeleted -status');

        // console.log('manufacturerProducts',manufacturerProducts);

        const manufacturerIds = manufacturerProducts.map(cp => cp.manufacturerId);

        // Fetch category details from Category collection
        const manufacturers = await Manufacturer.find({ _id: { $in: manufacturerIds } }).select('-isDeleted -status');
        manufacturers.forEach(manufacturer => {
            manufacturerMap.set(manufacturer._id.toString(), manufacturer.manufacturerName);
        });

        // Fetch product inventories
        const inventories = await ProductInventory.find({
            productId: { $in: products.map(product => product._id) }
        }).select("-__v -_id -isDeleted -status");

        // console.log('inventory',inventories);

        inventories.forEach(inventory => {
            inventoryMap.set(inventory.productId.toString(), inventory);
        });

        // Fetch multimedia images
        const multimediaImages = await MultiMediaImage.find({
            productId: { $in: products.map(product => product._id) },isDeleted:false
        }).sort({order: 1});
        multimediaImages.forEach(image => {
            multimediaMap.set(image.productId.toString(), `multimediaImages/${image.multimediaImage}`);
        });

        // Map and enrich the product data with related information
        const productData = products.map(product => {
            const categoryIdsForProduct = categoryProducts
                .filter(cp => cp.productId.toString() === product._id.toString())
                .map(cp => cp.categoryId);

            const categoryNamesForProduct = categoryIdsForProduct.map(categoryId => {
                const categoryName = categoryMap.get(categoryId.toString());
                if (!categoryName) {
                    console.warn(`No category found for categoryId: ${categoryId}`);
                    return 'Unknown Category'; // Default to 'Unknown Category' if not found
                }
                return categoryName;
            });

            const manufacturerIdsForProduct = manufacturerProducts
                .filter(cp => cp.productId.toString() === product._id.toString())
                .map(cp => cp.manufacturerId);

            const manufacturerNamesForProduct = manufacturerIdsForProduct.map(manufacturerId => {
                const manufacturerName = manufacturerMap.get(manufacturerId.toString());
                if (!manufacturerName) {
                    console.warn(`No category found for categoryId: ${manufacturerId}`);
                    return 'Unknown Category'; // Default to 'Unknown Category' if not found
                }
                return manufacturerName;
            });

            const productImageUrl = multimediaMap.get(product._id.toString()) || null;

            const inventory = inventoryMap.get(product._id.toString()) || {};


            // Log product and related data
            // console.log("product.isDeleted",product.isDeleted);

            return {
                ...product.toObject(),
                isDeleted: product.isDeleted, 
                categoryId: categoryIdsForProduct || [],
                categoryNames: categoryNamesForProduct || [],
                manufacturerId: manufacturerIdsForProduct || [],
                manufacturerNames: manufacturerNamesForProduct || [],
                productImageUrl,
                ...inventory.toObject()
            };
        });

        // Count the total number of products for pagination
        const totalRecords = await Product.countDocuments(filter);

        // Send the response with the paginated results
        responseHandler.successResponse(res, 'GetAllDataSuccess', {
            products: productData,
            totalRecords: totalRecords,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalRecords / limit)
        });

    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};







exports.getProductById = async (req, res) => {
    try {
        const productId = req.params.id;
        // Find the product by its ID
        const product = await Product.findById(productId);

        if (!product) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Fetch categories related to the product using the categoryProduct model
        const categoryProducts = await CategoryProduct.find({ productId: productId, isDeleted: false });

        // Extract category IDs
        const categoryIds = categoryProducts.map(categoryProduct => categoryProduct.categoryId).filter(Boolean);
        const categories = await Category.find({ _id: { $in: categoryIds } });

        // Extract category names from the fetched categories
        const categoryNames = categories.map(category => category.categoryName);


        // Fetch manufacturers related to the product using the manufacturerProduct model
        const manufacturerProducts = await ManufacturerProduct.find({ productId: productId, isDeleted: false });

        // Extract category IDs
        const manufacturerIds = manufacturerProducts.map(manufacturerProduct => manufacturerProduct.manufacturerId).filter(Boolean);
        const manufactuerers = await Manufacturer.find({ _id: { $in: manufacturerIds } });
        const manufacturerNames = manufactuerers.map(manufacturer => manufacturer.manufacturerName);

        // Extract manufacturerIds and tagIds from the product
        const tagIds = product.productTagId || [];

        // Utility function to convert an ID or an array of IDs to ObjectIds
        const toObjectIds = (ids) => {
            if (!ids) return [];
            return Array.isArray(ids)
                ? ids.filter(id => mongoose.Types.ObjectId.isValid(id)).map(id => new mongoose.Types.ObjectId(id))
                : [new mongoose.Types.ObjectId(ids)];
        };

        // Convert manufacturer and tag IDs to ObjectIds
        const manufacturerObjectIds = toObjectIds(manufacturerIds);
        const tagObjectIds = toObjectIds(tagIds);

        // Fetch related data using ObjectIds
        const manufacturers = await Manufacturer.find({ _id: { $in: manufacturerObjectIds } });
        const tags = await ProductTag.find({ _id: { $in: tagObjectIds } });

        // Fetch the inventory using productId from ProductInventory model
        const inventory = await ProductInventory.findOne({ productId: productId }).select("-__v -isDeleted -status -createdAt -updatedAt");

        // Map related data to the product
        const productTags = tags.map(tag => tag.tagName);

        const allWarehouses = await Warehouses.find({ isDeleted: false });

        let multipleWareHouses = [];

        if (inventory) {
            // Extract selected warehouses
            const selectedWarehouses = inventory.multipleWareHouses || [];

            // Create a map of selected warehouse IDs
            const selectedWarehouseIds = new Set(selectedWarehouses.map(w => w.wareHouse.toString()));

            // Process all warehouses, ensuring selected ones have their data, and others get null values
            multipleWareHouses = allWarehouses.map(warehouse => {
                const selectedWarehouse = selectedWarehouses.find(w => w.wareHouse.toString() === warehouse._id.toString());
                
                return selectedWarehouse
                    ? {...selectedWarehouse.toObject(),warehouseName: warehouse.warehouseName,_id: warehouse._id}  // Use data if warehouse is selected
                    : { // Otherwise, add with null values
                        _id: warehouse._id,
                        wareHouse: warehouse._id,
                        warehouseName: warehouse.warehouseName,
                        use: false,
                        stockQty: null,
                        reservedQty: null,
                        plannedQty: null
                    };
            });
        }

        const inventoryResponse = inventory
            ? {
                inventoryMethod: inventory.inventoryMethod,
                stockQuantity: inventory.stockQuantity,
                wareHouse: inventory.wareHouse,
                multiWareHouse: inventory.multiWareHouse,
                multipleWareHouses,
                displayAvailability: inventory.displayAvailability,
                displayStockQuantity: inventory.displayStockQuantity,
                minimumStockQuantity: inventory.minimumStockQuantity,
                lowStockActivity: inventory.lowStockActivity,
                notifyForQtyBelow: inventory.notifyForQtyBelow,
                backOrders: inventory.backOrders,
                allowBackInStockSubscription: inventory.allowBackInStockSubscription,
                productAvailabilityRange: inventory.productAvailabilityRange,
                minimumCartQty: inventory.minimumCartQty,
                maximumCartQty: inventory.maximumCartQty,
                allowedQuantities: inventory.allowedQuantities,
                notReturnable: inventory.notReturnable,
            }
            : null;

        // Send the response with enriched product data
        responseHandler.successResponse(res, 'GetDataByIdSuccess', {
            ...product.toObject(),
            categoryNames,  // Add category names
            categoryId: categoryIds,    // Add category IDs
            manufacturerId: manufacturerIds,    // Add category IDs
            manufacturerNames,
            productTags,
            ...inventoryResponse,
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};





exports.ProductMultiActiveDeActive = async (req, res) => {
    try {
        const { ids, isDeleted } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return responseHandler.errorResponse(res, "InvalidRequest");
        }

        const updateResult = await Product.ActiveDeActiveMultiple(ids, isDeleted);

        if (updateResult.nModified === 0) {
            return responseHandler.errorResponse(res, "NotFound");
        }
        const updatedData = await Product.find(
            { _id: { $in: ids } },
            { productName: 1, isDeleted: 1 }
        );

        return responseHandler.successResponse(res, "MultiActiveDeactiveSuccess");
    } catch (error) {
        return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


