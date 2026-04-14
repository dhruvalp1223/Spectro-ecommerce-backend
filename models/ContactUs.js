const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const contactusSchema = new mongoose.Schema({
  fullName: { type: String, allowNullEmpty: false },
  email: { type: String, allowNullEmpty: false },
  contact: { type: Number, allowNullEmpty: false },
  subject: { type: String, allowNullEmpty: false },
  description: { type: String, allowNullEmpty: true },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

contactusSchema.statics.createNew = async function (data) {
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

// contactusSchema method to get resources with filters
contactusSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v  -updatedAt');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
contactusSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

contactusSchema.statics.getById = async function (id) {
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

// Static method to update a resource
contactusSchema.statics.updateById = async function (id, data) {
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
contactusSchema.statics.softDeleteById = async function (id) {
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

contactusSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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
contactusSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt");
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = mongoose.model("ContactUs", contactusSchema, "contactUs");