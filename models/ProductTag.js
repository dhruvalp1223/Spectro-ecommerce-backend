const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const productTagSchema = new mongoose.Schema({
    tagName: { type: String, allowNullEmpty: false },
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

productTagSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v -createdAt -updatedAt -createdBy -updatedBy');
    } catch (err) {
        throw new Error(err.message);
    }
};

productTagSchema.statics.getData = async function (options) {
    try {
        const { sort = { createdAt: -1 }, query = {} } = options;

        return await this.find(query).sort(sort).select("-__v -createdAt -updatedAt -isDeleted -status -createdBy -updatedBy").lean();
    } catch (err) {
        throw new Error(err.message);
    }
};


productTagSchema.statics.getById = async function (id) {
    try {
        const result = await this.findById(id).select('-__v');

        if (!result) {
            throw new Error(responseMessages.NotFound.message);
        }

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};

//this static function use for the find a single data with field
productTagSchema.statics.findOneData = async function (options) {
    try {
        const { query = {} } = options;

        return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
        throw new Error(err.message);
    }
};


productTagSchema.statics.updateById = async function (id, data) {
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


productTagSchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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


module.exports = mongoose.model("ProductTag", productTagSchema, "productTags");