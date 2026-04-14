// models/EmailAccount.js
const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");
const bcrypt = require("bcryptjs");


const emailAccountSchema = new mongoose.Schema({
  emailAddress: { type: String,allowNullEmpty: false },
  displayName: {
    type: String,allowNullEmpty: true
  },
  userName: {
    type: String,allowNullEmpty: true
  },
  host: {
    type: String,allowNullEmpty: false
  },
  password: {
    type: String,allowNullEmpty: true
  },
  port: {
    type: Number,allowNullEmpty: false
  },
  ssl: {
    type: Boolean,allowNullEmpty: true
  },
  isDefault: {
    type: Boolean,
    default: false,allowNullEmpty: true
  },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: {
    type: Boolean,
    default: false,allowNullEmpty: true
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now ,allowNullEmpty: true},
  updatedAt: { type: Date,allowNullEmpty: true },
});



emailAccountSchema.statics.createNew = async function (data) {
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

// Static method to update an email account
emailAccountSchema.statics.updateById = async function (id, data) {
  try {
    const updatedAccount = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updatedAccount) {
      throw new Error(responseMessages.EmailAccountNotFound.message);
    }

    return updatedAccount;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get an email account by ID
emailAccountSchema.statics.getById = async function (id) {
  try {
    const emailAccount = await this.findById(id);

    if (!emailAccount) {
      throw new Error(responseMessages.EmailAccountNotFound.message);
    }

    return emailAccount;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get all email accounts with pagination and filtering options
emailAccountSchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit).select('-password -__v ');
  } catch (err) {
    throw new Error(err.message);
  }
};

//get data without Pagination
emailAccountSchema.statics.getData = async function (options) {
  try {
    const { sort = { createdAt: -1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

emailAccountSchema.statics.softDeleteById = async function (id) {
  try {
    const result = await this.findById(id);
    if (!result) {
      throw new Error(responseMessages.EmailAccountNotFound.message);
    }
    result.isDeleted = true;
    result.updatedAt = new Date();
    await result.save();
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

emailAccountSchema.statics.ActiveDeActive = async function (id, isDeleted) {
  try {
      const result = await this.findById(id);
      
      if (!result) {
          throw new Error(responseMessages.EmailAccountNotFound.message);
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

//this static function use for the find a single data with field
emailAccountSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

emailAccountSchema.statics.getDefaultEmailAccount = async function () {
  try {
    const defaultAccount = await this.findOne({ isDefault: true, isDeleted: false, status: 1 });
    if (!defaultAccount) {
      throw new Error(responseMessages.NotFound.message );
    }
    return defaultAccount;
  } catch (err) {
    throw new Error(err.message);
  }
};


module.exports = mongoose.model("EmailAccount", emailAccountSchema, "emailAccount");