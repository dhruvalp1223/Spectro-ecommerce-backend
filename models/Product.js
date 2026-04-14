// models/Product.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const productSchema = new mongoose.Schema({
  productName: { type: String, allowNullEmpty: false },
  shortDescription: { type: String },
  fullDescription: { type: String },
  manufacturerId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Manufacturer" }],
  showOnHomePage: { type: Boolean },
  order: { type: Number,default:0 },
  price: { type: Number },
  productTagId: [{ type: mongoose.Schema.Types.ObjectId, ref: "ProductTag" }],
  // published: { type: Boolean, default: true },
  // sku: { type: String },
  // gtIn: { type: String },
  // manufacturerPartNumber: { type: String },
  // productType: { type: String },  //value Single
  // productTemplate: { type: String },
  // visibleIndividually: { type: String },
  // customerRoleId: [{ type: mongoose.Schema.Types.ObjectId }],
  // vendor: { type: String },
  // requireOtherProducts: { type: Boolean }, //need here changes
  // allowCustomerReview: { type: Boolean },
  // displayOnlyUploadedImageAttributeCombination: { type: Boolean },
  // availableStartDate: { type: Date },
  // availableEndDate: { type: Date },
  // markAsNew: { type: Boolean },
  // markAsNewStartDate: { type: Date },
  // markAsNewEndDate: { type: Date },
  // adminComment: { type: String },

  //Prices
  // oldPrice: { type: Number },
  // productCost: { type: Number },
  // disableBuyButton: { type: Boolean },
  
  // disableWishListButton: { type: Boolean },
  // availablePreOrder: { type: Boolean },
  // preOrderAvailabilityStartDate: { type: Date },  // If availablePreOrder:true
  // callForPrice: { type: Boolean },
  // customerEnterPrice: { type: Boolean },
  // customerMinimumAmount: { type: Number },    //If customerEnterPrice:true
  // customerMaximumAmount: { type: Number },    //If customerEnterPrice:true
  // basePriceEnabled: { type: Boolean }, //(PAngV)
  // basePriceAmountInProduct: { type: Number },    //If basePriceEnabled:true
  // basePriceUnitOfProduct: { type: String },    //If basePriceEnabled:true
  // basePriceReferenceAmount: { type: Number },    //If basePriceEnabled:true
  // basePriceReferenceUnit: { type: String },    //If basePriceEnabled:true
  // discounts: { type: Number },
  // taxExempt: { type: Boolean },
  // taxCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" }, //If taxExempt:false

  //Shipping
  // shippingEnabled: { type: Boolean },
  // shippingWeight: { type: Number }, //If shippingEnabled:true
  // shippingLength: { type: Number },//If shippingEnabled:true
  // shippingWidth: { type: Number },//If shippingEnabled:true
  // shippingHeight: { type: Number },//If shippingEnabled:true
  // freeShipping: { type: Boolean },//If shippingEnabled:true
  // shipSeparately: { type: Boolean },//If shippingEnabled:true
  // additionalShippingCharge: { type: Number },//If shippingEnabled:true
  // deliveryDate: { type: String },//If shippingEnabled:true

  //Inventory
  // inventoryId: { type: mongoose.Schema.Types.ObjectId, ref: "ProductInventory" }, //If taxExempt:false

  //SEO Management
  searchEngineFriendlyPageName: { type: String ,unique: true},
  metaTitle: { type: String },
  metaKeywords: { type: String },
  metaDescription: { type: String },


  //TimeStamp
  status: { type: Number, default: 1, enum: [1, 2], },
  isDeleted: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
});

productSchema.statics.createNew = async function (data) {
  try {
    const result = new this(data);
    await result.save();
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

productSchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
  try {
    const result = await this.updateMany(
      { _id: { $in: ids } },
      { $set: { isDeleted: isDeleted, updatedAt: new Date() } }
    );
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

productSchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
    if (!result) {
       throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

productSchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query).sort(sort).select('-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status');
  } catch (err) {
    throw new Error(err.message);
  }
};

productSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query).select('-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status');
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get resources with filters
productSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    // Use the query to filter records
    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

productSchema.statics.updateById = async function (id, data) {
  try {
    const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updated) {
      throw new Error(responseMessages.NotFound.message);
    }
    const result = await this.findById(updated._id).select(
      "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy"
    );

    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = mongoose.model("Product", productSchema, "products");