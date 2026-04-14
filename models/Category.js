const mongoose = require("mongoose");
const { resourceDeleteSuccess } = require("../utils/responseMessages");

const categorySchema = new mongoose.Schema({
  //Category Info  
  categoryName: { type: String, allowNullEmpty: false },
  description: { type: String, allowNullEmpty: true },
  parentCategory: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null, allowNullEmpty: true }, // Reference to an existing category
  categoryImage: { type: String, allowNullEmpty: true },
  //display
  // published: { type: Boolean, default: false, allowNullEmpty: true },
  showOnHomePage: { type: Boolean, default: false, allowNullEmpty: true },
  includeInTopMenu: { type: Boolean, default: false, allowNullEmpty: true },
  order: { type: Number, allowNullEmpty: true,default:0 },
  //SEO
  searchEngineFriendlyPageName: { type: String,unique: true, allowNullEmpty: true },
  metaTitle: { type: String, allowNullEmpty: true },
  metaKeywords: { type: String, allowNullEmpty: true },
  metaDescription: { type: String, allowNullEmpty: true },
  status: {
    type: Number,
    default: 1,
    enum: [1, 2], // Valid enum values
    allowNullEmpty: true
  },
  isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
  createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
  updatedAt: { type: Date, allowNullEmpty: true },
});

categorySchema.statics.createNew = async function (data) {
  try {
    const result = new this(data);
    await result.save();
    
    const newdata = await this.findById(result._id).select(
      "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy"
    );
    return newdata;
  } catch (err) {
    throw new Error(err.message);
  }

};

// Static method to get resources with filters
categorySchema.statics.getAll = async function ( options) {
  try {
    const { limit, skip = 0, sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -createdBy -updatedBy").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

categorySchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status  -createdBy -updatedBy").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

categorySchema.statics.getCategoryPath = async function (category) {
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


categorySchema.statics.getById = async function (id) {
  try {
    const result = await this.findById(id).select('-__v -createdAt -updatedAt -createdBy -updatedBy ');
    if (!result) {
      throw new Error(responseMessages.NotFound.message);
    }
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to update a resource
categorySchema.statics.updateById = async function (id, data) {
  try {
    const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!updated) {
      throw new Error(responseMessages.NotFound.message);
    }

    const result = await this.findById(updated._id).select(
      "-__v -createdAt -updatedAt -isDeleted -status -createdBy -updatedBy"
    );

    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

categorySchema.statics.ActiveDeActiveMultiple = async function (ids, isDeleted) {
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
categorySchema.statics.findOneData = async function (query) {
  try {

    return await this.findOne(query).select( "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};



module.exports = mongoose.model("Category", categorySchema, "categoryMaster");