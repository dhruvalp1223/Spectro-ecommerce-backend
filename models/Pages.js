const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const pagesSchema = new mongoose.Schema({
  title: { type: String, allowNullEmpty: false },
  body: { type: String, allowNullEmpty: true },
  // published: { type: Boolean, default: true, allowNullEmpty: true },
  // includeInTopMenu: { type: Boolean, allowNullEmpty: true },
  // includeInFooterColumn1: { type: Boolean, allowNullEmpty: true },
  // includeInFooterColumn2: { type: Boolean, allowNullEmpty: true },
  // includeInFooterColumn3: { type: Boolean, allowNullEmpty: true },
  // includeInSiteMap: { type: Boolean, allowNullEmpty: true },
  // customerRoleId: [{ type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true }],
  // accessibleWhenStoreClosed: { type: Boolean, allowNullEmpty: true },
  systemName: { type: String, allowNullEmpty: true },
  searchEngineFriendlyPageName: { type: String, allowNullEmpty: true },
  metaTitle: { type: String, allowNullEmpty: true },
  metaKeywords: { type: String, allowNullEmpty: true },
  metaDescription: { type: String, allowNullEmpty: true },
  order: { type: Number, allowNullEmpty: true,default:0 },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

pagesSchema.statics.createNew = async function (data) {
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
pagesSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

pagesSchema.statics.getById = async function (id) {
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

pagesSchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

pagesSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a resource
pagesSchema.statics.updateById = async function (id, data) {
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
pagesSchema.statics.softDeleteById = async function (id) {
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

pagesSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("Pages", pagesSchema, "pages");