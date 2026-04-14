// models/SpecificationAttributeGroup.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const specificationAttributeGroupSchema = new mongoose.Schema({
    specificationAttributeGroupName: { type: String, allowNullEmpty: false },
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

specificationAttributeGroupSchema.statics.createNew = async function (data) {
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
specificationAttributeGroupSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
specificationAttributeGroupSchema.statics.getData = async function (options) {
    try {
        const { sort = { order: 1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy -isDeleted -status").sort(sort);
    } catch (err) {
        throw new Error(err.message);
    }
};

specificationAttributeGroupSchema.statics.getById = async function (id) {
    try {
        const result = await this.findById(id).select('-__v -createdAt -updatedAt -createdBy -updatedBy');

        if (!result) {
            throw new Error(responseMessages.SpecificationAttributeGroupNotFound.message);
        }

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};


specificationAttributeGroupSchema.statics.updateById = async function (id, data) {
    try {
        const result = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        if (!result) {
            throw new Error(responseMessages.SpecificationAttributeGroupNotFound.message);
        }

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};


specificationAttributeGroupSchema.statics.ActiveDeActive = async function (id, isDeleted) {
    try {
        const result = await this.findById(id);

        if (!result) {
            throw new Error(responseMessages.SpecificationAttributeGroupNotFound.message);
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

module.exports = mongoose.model("SpecificationAttributeGroup", specificationAttributeGroupSchema, "specificationAttributeGroups");