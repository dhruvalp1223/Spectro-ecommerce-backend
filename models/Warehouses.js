const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const wareHouseSchema = new mongoose.Schema({
  warehouseName: { type: String, required: true, allowNullEmpty: false },
  firstName: { type: String, allowNullEmpty: true },
  lastName: { type: String, allowNullEmpty: true },
  email: { type: String, allowNullEmpty: true },
  companyName: { type: String, allowNullEmpty: true },
  countryId: { type: mongoose.Schema.Types.ObjectId, ref: "Country", allowNullEmpty: true },
  stateId: { type: mongoose.Schema.Types.ObjectId, ref: "State", allowNullEmpty: true },
  region: { type: String, allowNullEmpty: true },
  cityName: { type: String, allowNullEmpty: true },
  address1: { type: String, allowNullEmpty: true },
  address2: { type: String, allowNullEmpty: true },
  zipCode: { type: Number, allowNullEmpty: true },
  phoneNumber: { type: Number, allowNullEmpty: true },
  faxNumber: { type: String, allowNullEmpty: true },
  adminComment: { type: String, allowNullEmpty: true },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

wareHouseSchema.statics.createNew = async function (data) {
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

// Static method to get resources with filters
wareHouseSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
wareHouseSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

wareHouseSchema.statics.getById = async function (id) {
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
wareHouseSchema.statics.findOneData = async function (options) {
  try {
      const { query = {} } = options;

      return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
      throw new Error(err.message);
  }
};

// Static method to update a resource
wareHouseSchema.statics.updateById = async function (id, data) {
  try {
    const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updated) {
      throw new Error(responseMessages.NotFound.message);
    }

    return updated;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to soft-delete a resource
wareHouseSchema.statics.softDeleteById = async function (id) {
  try {
    const result = await this.findById(id);

    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    result.isDeleted = true;
    result.updatedAt = new Date();
    await result.save();
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

wareHouseSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("Warehouses", wareHouseSchema, "warehouses");