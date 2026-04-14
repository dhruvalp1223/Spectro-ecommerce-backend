const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const newsItemSchema = new mongoose.Schema({
  title: { type: String,allowNullEmpty: false},
  shortDescription: { type: String,allowNullEmpty: true},
  fullDescription: { type: String,allowNullEmpty: true},
  allowComments: { type: Boolean,allowNullEmpty: true},
  startDate: { type: Date,allowNullEmpty: true},
  endDate: { type: Date,allowNullEmpty: true},
  published: { type: Boolean,default:true,allowNullEmpty: true},
  searchEngineFriendlyPageName: { type: String,allowNullEmpty: true},
  metaTitle: { type: String,allowNullEmpty: true},
  metaKeywords: { type: String,allowNullEmpty: true},
  metaDescription: { type: String,allowNullEmpty: true},
  order: { type: Number ,allowNullEmpty: true,default:0},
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
  updatedAt: { type: Date,allowNullEmpty: true },
});

newsItemSchema.statics.createNew = async function (data) {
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
  newsItemSchema.statics.getAll = async function (options = {}) {
    try {
    const { limit, skip = 0, sort = {  createdAt:-1 }, query = {} } = options;
  
    return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v  -updatedAt -createdBy -updatedBy');
  } catch (err) {
    throw new Error(err.message);
  }
  };

  newsItemSchema.statics.getData = async function (options) {
    try {
      const { sort = { order: 1 }, query = {} } = options;
  
      return await this.find(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy").sort(sort);
    } catch (err) {
      throw new Error(err.message);
    }
  };

  newsItemSchema.statics.getById = async function (id) {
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
  
  // Static method to update a resource
  newsItemSchema.statics.updateById = async function (id, data) {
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
  newsItemSchema.statics.softDeleteById = async function (id) {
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

  newsItemSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("NewsItem", newsItemSchema, "newsItems");