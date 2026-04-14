// models/Resource.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const resourceSchema = new mongoose.Schema({
  resourceName: { type: String,allowNullEmpty: false},
  resourceValue : {
    type: String,allowNullEmpty: true
  },
  languageId: { type: mongoose.Schema.Types.ObjectId, ref: "Language",allowNullEmpty: false},
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { 
    type: Boolean, 
    default: false ,allowNullEmpty: true
},
  createdAt: { type: Date, default: Date.now ,allowNullEmpty: true},
  updatedAt: { type: Date,allowNullEmpty: true },
});


resourceSchema.statics.createNew = async function (data) {
  try {
    const newResource = new this(data);
    await newResource.save();
    return newResource;
  } catch (err) {
    throw new Error(err.message);
  }

};

// Static method to get resources with filters
resourceSchema.statics.getAll = async function (filters, options) {
  try {
  const { limit, skip = 0, sort = {  _id: -1 }, query = {} } = options;

  return await this.find(query, "-__v -createdAt").sort(sort).skip(skip).limit(limit);
} catch (err) {
  throw new Error(err.message);
}
};

// Static method to update a resource
resourceSchema.statics.updateById = async function (id, data) {
  try {
    const updatedResources = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updatedResources) {
      throw new Error(responseMessages.resourceNotFound.message);
    }

    return updatedResources;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to soft-delete a resource
resourceSchema.statics.softDeleteById = async function (id) {
  try {
    const resource = await this.findById(id);
    
    if (!resource) {
      throw new Error(responseMessages.resourceNotFound.message);
    }
    resource.isDeleted = true;
    resource.updatedAt = new Date();
    await resource.save();
    return resource;
  } catch (err) {
    throw new Error(err.message);
  }
};

resourceSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("Resource", resourceSchema, "resources");