// models/multiMediaImage.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const multiMediaImageSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", allowNullEmpty: true },
    multimediaImage: { type: String, allowNullEmpty: true },
    // productAttributeMappingId: { type: mongoose.Schema.Types.ObjectId, ref: "ProductAttributeMapping", default: null, allowNullEmpty: true },
    // productAttributeValueMappingId: { type: mongoose.Schema.Types.ObjectId, ref: "ProductAttributeValueMapping", default: null, allowNullEmpty: true },

    alter: { type: String, allowNullEmpty: true },
    title: { type: String, allowNullEmpty: true },
    order: { type: Number, allowNullEmpty: true,default:0 },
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
    createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
    updatedAt: { type: Date, allowNullEmpty: true },
});

multiMediaImageSchema.statics.createNew = async function (data) {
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
multiMediaImageSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
multiMediaImageSchema.statics.getData = async function (options) {
    try {
        const { sort = { order: 1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -status -isDeleted").sort(sort).lean();
    } catch (err) {
        throw new Error(err.message);
    }
};

multiMediaImageSchema.statics.getById = async function (id) {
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


multiMediaImageSchema.statics.updateById = async function (id, data) {
    try {
        const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        if (!updated) {
            throw new Error(responseMessages.NotFound.message);
        }

        const result = await this.findById(updated._id).select(
            "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy"
        );

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};

//this static function use for the find a single data with field
multiMediaImageSchema.statics.findOneData = async function (options) {
    try {
        const { query = {} } = options;

        return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
        throw new Error(err.message);
    }
};


multiMediaImageSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("MultiMediaImage", multiMediaImageSchema, "multimediaImage");