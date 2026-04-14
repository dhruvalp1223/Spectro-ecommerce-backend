const mongoose = require('mongoose');
const responseMessages = require("../utils/responseMessages");

const MenuSchema = new mongoose.Schema({
    name: {
        type: String,
        allowNullEmpty: false
    },
    url: {
        type: String,
        allowNullEmpty: true
    },
    icon: {
        type: String,
        required: false,
        default: null, allowNullEmpty: true
    },
    parentMenu: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuMaster',
        default: null, allowNullEmpty: true
    },
    order: {
        type: String, allowNullEmpty: true,default:0
    },
    status: {
        type: Number,
        enum: [1, 2], // 1 for active, 2 for inactive
        default: 1, allowNullEmpty: true
    },
    isDeleted: {
        type: Boolean,
        default: false, allowNullEmpty: true
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    createdAt: {
        type: Date,
        default: Date.now, allowNullEmpty: true
    },
    updatedAt: {
        type: Date, allowNullEmpty: true
    }
});

// Virtual field to populate submenus when fetching a menu
MenuSchema.virtual('subMenus', {
    ref: 'MenuMaster',
    localField: '_id',
    foreignField: 'parentMenu',
    justOne: false
});

MenuSchema.statics.createNew = async function (data) {
    try {
        const result = new this(data);
        await result.save();
        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};

// Get all roles with options for pagination and sorting
MenuSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

        // Use the query to filter records
        return await this.find(query, "-__v -createdAt").sort(sort).skip(skip).limit(limit);
    } catch (err) {
        throw new Error(err.message);
    }
};

//get data without Pagination
MenuSchema.statics.getData = async function (options) {
    try {
        const { sort = { order: 1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status -createdBy -updatedBy").sort(sort);
    } catch (err) {
        throw new Error(err.message);
    }
};

MenuSchema.statics.getById = async function (id) {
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


MenuSchema.statics.updateById = async function (id, data) {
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
MenuSchema.statics.findOneData = async function (options) {
    try {
        const { query = {} } = options;

        return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
        throw new Error(err.message);
    }
};


MenuSchema.statics.ActiveDeActive = async function (id, isDeleted) {
    try {
        // Find the parent menu
        const result = await this.findById(id);
        if (!result) {
            throw new Error(responseMessages.NotFound.message);
        }

        // Check if parent is deactivated and prevent child activation
        if (!isDeleted) { // Trying to activate
            const parent = await this.findOne({ _id: result.parentMenu, isDeleted: true });
            if (parent) {
                throw new Error("Cannot activate this menu because its parent is deactivated.");
            }
        }

        // Update the isDeleted field for the parent menu
        result.isDeleted = isDeleted;
        result.updatedAt = new Date();
        await result.save();

        // If deactivating, deactivate all child menus recursively
        if (isDeleted) {
            const markChildrenAsDeleted = async (parentId, isDeleted) => {
                const childMenus = await this.find({ parentMenu: parentId });

                for (const childMenu of childMenus) {
                    childMenu.isDeleted = isDeleted;
                    childMenu.updatedAt = new Date();
                    await childMenu.save();

                    // Recurse for deeper levels
                    await markChildrenAsDeleted(childMenu._id, isDeleted);
                }
            };

            await markChildrenAsDeleted(id, isDeleted);
        }

        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};




module.exports = mongoose.model('MenuMaster', MenuSchema, 'menuMaster');