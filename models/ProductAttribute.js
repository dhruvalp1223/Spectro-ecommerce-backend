const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const productAttributeSchema = new mongoose.Schema({
  productAttributeName: { type: String,allowNullEmpty: false },
  description: { type: String,allowNullEmpty: true},
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], 
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false,allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now ,allowNullEmpty: true},
  updatedAt: { type: Date,allowNullEmpty: true },
});

productAttributeSchema.statics.createNew = async function (data) {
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

productAttributeSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
productAttributeSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get currency by ID
productAttributeSchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select('-__v -createdAt -updatedAt -createdBy -updatedBy ');
    if (!result) {
       throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a currency
productAttributeSchema.statics.updateById = async function (id, data) {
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

productAttributeSchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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


module.exports = mongoose.model("ProductAttribute", productAttributeSchema, "productAttributes");