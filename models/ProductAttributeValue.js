const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const ProductAttributeValueSchema = new mongoose.Schema({
  predefinedProductAttributeName: { type: String, required: true },
  productAttributeId: { type: mongoose.Schema.Types.ObjectId, ref: "ProductAttribute",allowNullEmpty: false},
  priceAdjustment: { type: Number,allowNullEmpty: true},
  priceAdjustmentUsePercentage:{ type: Boolean,allowNullEmpty: true},
  weightAdjustment: { type: Number,allowNullEmpty: true},
  cost: { type: Number,allowNullEmpty: true},
  isPreSelected:{ type: Boolean,allowNullEmpty: true},
  order: { type: Number,allowNullEmpty: true,default:0},
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], 
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false ,allowNullEmpty: true},
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now,allowNullEmpty: true },
  updatedAt: { type: Date ,allowNullEmpty: true},
});

ProductAttributeValueSchema.statics.createNew = async function (data) {
  try {
    const newdata = new this(data);
    await newdata.save();
    const result = await this.findById(newdata._id).select(
      "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy"
    );
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

ProductAttributeValueSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
ProductAttributeValueSchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status -createdBy -updatedBy").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get currency by ID
ProductAttributeValueSchema.statics.getById = async function (id) {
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

//this static function use for the find a single data with field
ProductAttributeValueSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a currency
ProductAttributeValueSchema.statics.updateById = async function (id, data) {
  try {
    const result = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

ProductAttributeValueSchema.statics.ActiveDeActive = async function (id, isDeleted) {
    try {
        const result = await this.findById(id);
        
        if (!result) {
            throw new Error(responseMessages.NotFound.message);
        }
        result.isDeleted = isDeleted;
        result.updatedAt = new Date();
        
        await result.save();
        return result;
    } catch (err) {
        throw new Error(err.message);
    }
  };


module.exports = mongoose.model("ProductAttributeValue", ProductAttributeValueSchema, "productAttributesValues");