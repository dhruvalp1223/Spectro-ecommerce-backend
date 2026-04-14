// models/CustomerRole.js       show in product
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const customerRoleSchema = new mongoose.Schema({
    customerRoleName: { type: String, allowNullEmpty: false },
    active: { type: Boolean, allowNullEmpty: true },
    freeShipping: { type: Boolean, allowNullEmpty: true },
    taxExempt: { type: Boolean, allowNullEmpty: true },
    overRideDefaultTaxDisplayType: { type: Boolean, allowNullEmpty: true },
    defaultTaxDisplayType: { type: String, allowNullEmpty: true },  //if overRideDefaultTaxDisplayType:true
    enablePasswordLifeline: { type: Boolean, allowNullEmpty: true },
    purchasedWithProductId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product", allowNullEmpty: true }],
    isSystemRole: { type: Boolean, default: true, allowNullEmpty: true },
    systemName: { type: String, allowNullEmpty: true },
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

customerRoleSchema.statics.createNew = async function (data) {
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
customerRoleSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
customerRoleSchema.statics.getData = async function (options) {
    try {
        const { sort = { createdAt: -1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status -createdBy -updatedBy").sort(sort);
    } catch (err) {
        throw new Error(err.message);
    }
};

customerRoleSchema.statics.getById = async function (id) {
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


customerRoleSchema.statics.updateById = async function (id, data) {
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

customerRoleSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("CustomerRole", customerRoleSchema, "customerRole");