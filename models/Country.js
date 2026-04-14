const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const countrySchema = new mongoose.Schema({
  countryName: { type: String, allowNullEmpty: false },
  // twoLetterIsoCode: { type: String, allowNullEmpty: true },
  // threeLetterIsoCode: { type: String, allowNullEmpty: true },
  // numericIsoCode: { type: Number, allowNullEmpty: true },
  // subjectToVat: { type: Boolean, default: false, allowNullEmpty: true },
  // published: { type: Boolean, default: false, allowNullEmpty: true },
  order: { type: Number, allowNullEmpty: true ,default:0},
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

countrySchema.statics.addNew = async function (data) {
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

// Get all roles with options for pagination and sorting
countrySchema.statics.getAll = async function (filters, options) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;
    // Use the query to filter records
    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
countrySchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

countrySchema.statics.getById = async function (id) {
  try {
    const country = await this.findById(id);

    if (!country) {
      throw new Error(responseMessages.CountryNotFound.message);
    }

    return country;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Update role details
countrySchema.statics.updateById = async function (id, data) {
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


countrySchema.statics.softDeleteById = async function (id) {
  try {
    const country = await this.findById(id);

    if (!country) {
      throw new Error(responseMessages.CountryNotFound.message);
    }
    country.isDeleted = true;
    country.updatedAt = new Date();
    await country.save();
    return country;
  } catch (err) {
    throw new Error(err.message);
  }
};

countrySchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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

//this static function use for the find a single data with field
countrySchema.statics.findOneData = async function (query) {
  try {

    return await this.findOne(query).select("-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = mongoose.model("Country", countrySchema, "countries");