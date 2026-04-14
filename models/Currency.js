const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const currencySchema = new mongoose.Schema({
  currencyName: { type: String,allowNullEmpty: false },
  currencyCode: { type: String,allowNullEmpty: false},
  rate: { type: Number,allowNullEmpty: true },
  displayLocale: { type: String,allowNullEmpty: true },
  roundingType: { type: String ,allowNullEmpty: true},
  published: { type: Boolean, default: false,allowNullEmpty: true },
  primaryStoreCurrency: { type: Boolean, default: false,allowNullEmpty: true },
  primaryExchangeRateCurrency: { type: Boolean, default: false,allowNullEmpty: true },
  order: { type: Number ,allowNullEmpty: true,default:0},
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false,allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now ,allowNullEmpty: true},
  updatedAt: { type: Date,allowNullEmpty: true },
});

// Static method to create a currency
currencySchema.statics.createNew = async function (data) {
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

// Static method to get all currencies with pagination and sorting
currencySchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
currencySchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get currency by ID
currencySchema.statics.getById = async function (id) {
  try {
    const currency = await this.findById(id);
    if (!currency) {
       throw new Error(responseMessages.CurrencyNotFound.message);
    }
    return currency;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a currency
currencySchema.statics.updateById = async function (id, data) {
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

// Static method to soft delete a currency
currencySchema.statics.softDeleteById = async function (id) {
  try {
    const currency = await this.findById(id);
    if (!currency) {
      throw new Error(responseMessages.CurrencyNotFound.message);
    }
    currency.isDeleted = true;
    currency.updatedAt = new Date();
    await currency.save();
    return currency;
  } catch (err) {
    throw new Error(err.message);
  }
};

currencySchema.statics.ActiveDeActive = async function (id, isDeleted) {
  try {
      const result = await this.findById(id);
      
      if (!result) {
          throw new Error(responseMessages.NotFound.message);
      }

      // Set the isDeleted field based on the passed value
      result.isDeleted = isDeleted;
      result.updatedAt = new Date();
      
      await result.save();
      return result;
  } catch (err) {
      throw new Error(err.message);
  }
};

//this static function use for the find a single data with field
currencySchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = mongoose.model("Currency", currencySchema, "currencies");