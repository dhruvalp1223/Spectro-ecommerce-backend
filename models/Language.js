// models/Resource.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const languageSchema = new mongoose.Schema({
  languageName: { type: String, allowNullEmpty: false },
  languageCulture: {
    type: String, allowNullEmpty: true
  },
  seoCode: {
    type: String, allowNullEmpty: false
  },
  flagImageName: {
    type: String, allowNullEmpty: true
  },
  rightToLeft: { type: Boolean, default: false, allowNullEmpty: true },
  defaultCurrency: {
    type: String
  },
  published: { type: Boolean, default: false, allowNullEmpty: true },
  order: {
    type: Number, allowNullEmpty: true,default:0
  },
  markAsDefault: {
    type: Boolean,
    default: false, allowNullEmpty: true
  },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: {
    type: Boolean,
    default: false, allowNullEmpty: true
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

languageSchema.statics.createNew = async function (data) {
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
languageSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    // Use the query to filter records
    return await this.find(query).sort(sort).skip(skip).limit(limit).select("-__v  -createdBy -updatedBy -updatedAt");
  } catch (err) {
    throw new Error(err.message);
  }
};

languageSchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select("-__v -createdAt -updatedAt -createdBy -updatedBy");

    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }

    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};


languageSchema.statics.updateById = async function (id, data) {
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


languageSchema.statics.softDeleteById = async function (id) {
  try {
    const language = await this.findById(id);

    if (!language) {
      throw new Error(responseMessages.languageNotFound.message);
    }
    language.isDeleted = true;
    language.updatedAt = new Date();
    await language.save();
    return language;
  } catch (err) {
    throw new Error(err.message);
  }
};

languageSchema.statics.ActiveDeActive = async function (id, isDeleted) {
  try {
    const result = await this.findById(id);

    if (!result) {
      throw new Error(responseMessages.languageNotFound.message);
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
languageSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = mongoose.model("Language", languageSchema, "languages");