const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const stateSchema = new mongoose.Schema({
  stateName: { type: String, allowNullEmpty: false },
  // abbreviation: { type: String, allowNullEmpty: true },
  countryId: { type: mongoose.Schema.Types.ObjectId, ref: "Country", allowNullEmpty: false },
  // published: { type: Boolean, default: false, allowNullEmpty: true },
  order: { type: Number, allowNullEmpty: true,default:0 },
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

stateSchema.statics.createNew = async function (data) {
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
stateSchema.statics.getAll = async function (filters, options) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
stateSchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

stateSchema.statics.getById = async function (id) {
  try {
    const state = await this.findById(id);

    if (!state) {
      throw new Error(responseMessages.StateNotFound.message);
    }

    return state;
  } catch (err) {
    throw new Error(err.message);
  }

};

//this static function use for the find a single data with field
stateSchema.statics.findOneData = async function (options) {
  try {
      const { query = {} } = options;

      return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
      throw new Error(err.message);
  }
};


// Static method to update a resource
stateSchema.statics.updateById = async function (id, data) {
  try {
    const updatedState = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updatedState) {
      throw new Error(responseMessages.StateNotFound.message);
    }

    return updatedState;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to soft-delete a resource
stateSchema.statics.softDeleteById = async function (id) {
  try {
    const state = await this.findById(id);

    if (!state) {
      throw new Error(responseMessages.StateNotFound.message);
    }
    state.isDeleted = true;
    state.updatedAt = new Date();
    await state.save();
    return state;
  } catch (err) {
    throw new Error(err.message);
  }
};

stateSchema.statics.ActiveDeActive = async function (id, isDeleted) {
  try {
    const result = await this.findById(id);

    if (!result) {
      throw new Error(responseMessages.StateNotFound.message);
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

module.exports = mongoose.model("State", stateSchema, "states");