const mongoose = require("mongoose");
const { ObjectID } = mongoose.Types;
const responseMessages = require("../utils/responseMessages");

const roleMasterSchema = new mongoose.Schema({
  roleName: { type: String,allowNullEmpty: false},
  description: { type: String,allowNullEmpty: true },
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
  updatedAt: { type: Date ,allowNullEmpty: true},
});

// Create a new role
roleMasterSchema.statics.createNew = async function (data) {
  try {
    data.createdAt = new Date();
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
roleMasterSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
roleMasterSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

//this static function use for the find a single data with field
roleMasterSchema.statics.findOneData = async function (options) {
  try {
      const { query = {} } = options;

      return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
      throw new Error(err.message);
  }
};


// Update role details
roleMasterSchema.statics.updateById = async function (id, data) {
  try {
    data.updatedAt = new Date();
    const result = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};



// Soft delete a role (set isDeleted to true)
roleMasterSchema.statics.softDeleteById = async function (id) {
  try {
    const result = await this.findByIdAndUpdate(
     id,
      { $set: { isDeleted: true, updatedAt: new Date() }}, { new: true, runValidators: true }
    );
    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

// RoleActiveDeActive
roleMasterSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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


module.exports = mongoose.model("RoleMaster", roleMasterSchema,"roleMaster");