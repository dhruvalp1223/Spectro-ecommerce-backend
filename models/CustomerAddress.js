const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const customerAddressSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", allowNullEmpty: false },
  firstName: { type: String, allowNullEmpty: false },
  lastName: { type: String, allowNullEmpty: false },
  email: { type: String, allowNullEmpty: false },
  companyName: { type: String, allowNullEmpty: true },
  countryId: { type: mongoose.Schema.Types.ObjectId, ref: "Country", allowNullEmpty: true },
  stateId: { type: mongoose.Schema.Types.ObjectId, ref: "State", allowNullEmpty: true },
  region: { type: String, allowNullEmpty: true },
  city: { type: String, allowNullEmpty: true },
  address1: { type: String, allowNullEmpty: true },
  address2: { type: String, allowNullEmpty: true },
  zipCode: { type: String, allowNullEmpty: true },
  phoneNumber: { type: Number, allowNullEmpty: true },
  faxNumber: { type: Number, allowNullEmpty: true },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

customerAddressSchema.statics.createNew = async function (data) {
  try {
    const newdata = new this(data);
    await newdata.save();

    const result = await this.findById(newdata._id).select(
      "-__v -createdAt -isDeleted -status -updatedAt"
    );
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

customerAddressSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
customerAddressSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get currency by ID
customerAddressSchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select('-__v -createdAt -updatedAt');
    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a currency
customerAddressSchema.statics.updateById = async function (id, data) {
  try {
    const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
    if (!updated) {
      throw new Error(responseMessages.NotFound.message);
    }
    const result = await this.findById(updated._id).select(
      "-__v -createdAt -isDeleted -status -updatedAt"
    );
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

customerAddressSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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


customerAddressSchema.statics.softDeleteById = async function (id) {
  try {
    const currency = await this.findById(id);
    if (!currency) {
      throw new Error(responseMessages.NotFound.message);
    }
    currency.isDeleted = true;
    currency.updatedAt = new Date();
    await currency.save();
    return currency;
  } catch (err) {
    throw new Error(err.message);
  }
};


//this static function use for the find a single data with field
customerAddressSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt");
  } catch (err) {
    throw new Error(err.message);
  }
};


module.exports = mongoose.model("CustomerAddress", customerAddressSchema, "customerAddresses");