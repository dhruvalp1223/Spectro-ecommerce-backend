// models/Manufacturer.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const manufacturerSchema = new mongoose.Schema({
    manufacturerName: { type: String,allowNullEmpty: false},
    description: { type: String,allowNullEmpty: true },
    manufacturerImage: { type: String,allowNullEmpty: true },
    // published: { type: Boolean, default: false,allowNullEmpty: true },
    order: { type: Number,allowNullEmpty: true,default:0 },
    searchEngineFriendlyPageName: { type: String,unique: true,allowNullEmpty: true },
    metaTitle: { type: String,allowNullEmpty: true },
    metaKeywords: { type: String ,allowNullEmpty: true},
    metaDescription: { type: String,allowNullEmpty: true },
    status: {
        type: Number,
        default: 1,
        enum: [1, 2], // Valid enum values,
        allowNullEmpty: true
    },
    isDeleted: {
        type: Boolean,
        default: false,allowNullEmpty: true
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
    createdAt: { type: Date, default: Date.now,allowNullEmpty: true },
    updatedAt: { type: Date,allowNullEmpty: true },
});

manufacturerSchema.statics.createNew = async function (data) {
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
manufacturerSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

manufacturerSchema.statics.getData = async function (options) {
    try {
      const { sort = { order: 1 }, query = {} } = options;
      
      return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort).lean();
    } catch (err) {
      throw new Error(err.message);
    }
  };
  

manufacturerSchema.statics.getById = async function (id) {
    try {
        const result = await this.findById(id).select('-__v -createdAt -updatedAt -createdBy -updatedBy');

        if (!result) {
            throw new Error(responseMessages.ManufacturerNotFound.message);
        }

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};


manufacturerSchema.statics.updateById = async function (id, data) {
    try {
        const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        if (!updated) {
            throw new Error(responseMessages.ManufacturerNotFound.message);
        }

        const result = await this.findById(updated._id).select(
            "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy"
          );

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};


manufacturerSchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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
manufacturerSchema.statics.findOneData = async function (options) {
    try {
      const { query = {} } = options;
  
      return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
      throw new Error(err.message);
    }
  };

module.exports = mongoose.model("Manufacturer", manufacturerSchema, "manufacturers");