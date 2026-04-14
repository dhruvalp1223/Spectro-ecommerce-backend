// models/specificationAttribute.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const specificationAttributeSchema = new mongoose.Schema({
    specificationAttributeName: { type: String, allowNullEmpty: false },
    specificationAttributeGroupId: { type: mongoose.Schema.Types.ObjectId, ref: "SpecificationAttributeGroup", default: null, allowNullEmpty: true },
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

specificationAttributeSchema.statics.createNew = async function (data) {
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
specificationAttributeSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy ").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
specificationAttributeSchema.statics.getData = async function (options) {
    try {
        const { sort = { order: 1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
    } catch (err) {
        throw new Error(err.message);
    }
};

specificationAttributeSchema.statics.getById = async function (id) {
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

//this static function use for the find a single data with field
specificationAttributeSchema.statics.findOneData = async function (options) {
    try {
        const { query = {} } = options;

        return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
        throw new Error(err.message);
    }
};



specificationAttributeSchema.statics.updateById = async function (id, data) {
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

specificationAttributeSchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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

module.exports = mongoose.model("SpecificationAttribute", specificationAttributeSchema, "specificationAttributes");