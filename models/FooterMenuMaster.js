const mongoose = require('mongoose');

const FooterMenuSchema = new mongoose.Schema({
  name: {
    type: String,
    allowNullEmpty: true
  },
  route: {
    type: String,
    allowNullEmpty: true
  },
  parentMenu: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FooterMenu',
    default: null,
    allowNullEmpty: true
  },
  order: {
    type: Number, allowNullEmpty: true,default:0
  },
  searchEngineFriendlyPageName: { type: String, allowNullEmpty: true },
  metaTitle: { type: String, allowNullEmpty: true },
  metaKeywords: { type: String, allowNullEmpty: true },
  metaDescription: { type: String, allowNullEmpty: true },
  status: {
    type: Number,
    enum: [1, 2], // 1 for active, 2 for inactive
    default: 1, allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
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
FooterMenuSchema.virtual('subMenus', {
  ref: 'FooterMenuMaster',
  localField: '_id',
  foreignField: 'parentMenu',
  justOne: false
});

FooterMenuSchema.statics.createNew = async function (data) {
  try {
    const result = new this(data);
    await result.save();
    return result;
  } catch (err) {
    throw new Error(err.message);
  }

};

// Static method to get resources with filters
FooterMenuSchema.statics.getAll = async function (filters, options) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

FooterMenuSchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

FooterMenuSchema.statics.getCategoryPath = async function (category) {
  const path = [];
  path.push(category.categoryName);

  if (category.parentCategory) {
    const parentCategory = await this.findById(category.parentCategory).lean();
    if (parentCategory) {
      const parentPath = await this.getCategoryPath(parentCategory);
      path.unshift(...parentPath);
    }
  }
  return path;
};


FooterMenuSchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select('-__v -createdAt -updatedAt');

    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }

    return result;
  } catch (err) {
    throw new Error(err.message);
  }

};

// Static method to update a resource
FooterMenuSchema.statics.updateById = async function (id, data) {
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

FooterMenuSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

//this static function use for the find a single data with field
FooterMenuSchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};



module.exports = mongoose.model('FooterMenuMaster', FooterMenuSchema, 'footerMenuMaster');