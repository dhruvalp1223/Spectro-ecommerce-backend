// models/ProductAttributeMapping.js       show in product Edit Page
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const ProductAttributeMappingSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product",allowNullEmpty: false},
    productAttributeId: { type: mongoose.Schema.Types.ObjectId, ref: "ProductAttribute",allowNullEmpty: false},
    isRequired:{type:Boolean,allowNullEmpty: true},
    controlType: { type: String,allowNullEmpty: true},
    order: { type: Number,allowNullEmpty: true,default:0},
    // defaultValue: { type: String,allowNullEmpty: true},//multiline textbox or textbox
    // textPrompt: { type: String,allowNullEmpty: true},
    // minimumLength: { type: Number,allowNullEmpty: true},//multiline textbox or textbox
    // maximumLength: { type: Number,allowNullEmpty: true}, //multiline textbox or textbox
    // allowedFileExtension: { type: String,allowNullEmpty: true},//if controlType is FileUpload
    // maximumFileSize: { type: Number,allowNullEmpty: true},  //Size in KB //if controlType is FileUpload
 
    // //Condition
    // enableCondition:{type:Boolean,allowNullEmpty: true},
    // conditionAttributeId:{ type: mongoose.Schema.Types.ObjectId, ref: "ProductAttribute",allowNullEmpty: true},
    // conditionAttributeValue:[{ type: mongoose.Schema.Types.ObjectId, ref: "ProductAttributePredefinedValueMapping",allowNullEmpty: true}],
    status: {
        type: Number,
        default: 1,
        enum: [1, 2], // Valid enum values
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

ProductAttributeMappingSchema.statics.createNew = async function (data) {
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
ProductAttributeMappingSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, " -__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit).lean();
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
ProductAttributeMappingSchema.statics.getData = async function (options) {
    try {
      const { sort = { order: 1 }, query = {} } = options;
  
      return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).lean();
    } catch (err) {
      throw new Error(err.message);
    }
  };

ProductAttributeMappingSchema.statics.getById = async function (id) {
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


ProductAttributeMappingSchema.statics.updateById = async function (id, data) {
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

//this static function use for the find a single data with field
ProductAttributeMappingSchema.statics.findOneData = async function (options) {
    try {
      const { query = {} } = options;
  
      return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
      throw new Error(err.message);
    }
  };

ProductAttributeMappingSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("ProductAttributeMapping", ProductAttributeMappingSchema, "productAttributeMappings");