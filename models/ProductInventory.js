const mongoose = require("mongoose");

const productInventorySchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product"},
  inventoryMethod: { type: String },
  stockQuantity: { type: Number },
  wareHouse: { type: mongoose.Schema.Types.ObjectId, ref: "Warehouses" },
  multiWareHouse: { type: Boolean, default: false },
  multipleWareHouses: [{  //if multiWareHouse:true
    _id: false,  // This prevents Mongoose from auto-generating _id for each entry
    wareHouse: { type: mongoose.Schema.Types.ObjectId, ref: "Warehouses" }, //if multiWareHouse:true
    use: { type: Boolean }, //if multiWareHouse:true
    stockQty: { type: Number }, //if multiWareHouse:true
    reservedQty: { type: Number }, //if multiWareHouse:true
    plannedQty: { type: Number }, //if multiWareHouse:true
  }],
  displayAvailability: { type: Boolean },
  displayStockQuantity: { type: Boolean },
  minimumStockQuantity: { type: Number },
  lowStockActivity: { type: String },
  notifyForQtyBelow: { type: Number },
  allowedOnlyExistingAttributeCombinations: { type: Boolean },

  //backOrders
  backOrders: { type: String },
  allowBackInStockSubscription: { type: Boolean }, //backOrder: Values No backOrder
  productAvailabilityRange: { type: String }, //backOrder: Values No backOrder or Allow qty below 0 and notify customer
  minimumCartQty: { type: Number },   //backOrder: Values No backOrder or Allow qty below 0 or Allow qty below 0 and notify customer
  maximumCartQty: { type: Number },    //backOrder: Values No backOrder or Allow qty below 0 or Allow qty below 0 and notify customer
  allowedQuantities: { type: Number },     //backOrder: Values No backOrder or Allow qty below 0 or Allow qty below 0 and notify customer
  notReturnable: { type: Boolean },
  status: { type: Number, default: 1, enum: [1, 2], },
  isDeleted: { type: Boolean, default: false },
});


productInventorySchema.pre('save', function (next) {
  // If `multiWareHouse` is false or not provided, remove `multipleWareHouses` from the document
  if (!this.multiWareHouse) {
    this.multipleWareHouses = undefined; // Ensures the field is not saved if it's not provided
  }
  next();
});

productInventorySchema.statics.createNew = async function (data) {
  try {
    const result = new this(data);
    await result.save();
    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};

productInventorySchema.statics.getData = async function (options) {
  try {
    const { sort = { order: 1 }, query = {} } = options;

    return await this.find(query, "-__v -createdAt -updatedAt -isDeleted -status").sort(sort);
  } catch (err) {
    throw new Error(err.message);
  }
};

// Static method to get resources with filters
productInventorySchema.statics.getAll = async function (options = {}) {
  try {
    const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

    // Use the query to filter records
    return await this.find(query, "-__v -createdAt -updatedAt").sort(sort).skip(skip).limit(limit);
  } catch (err) {
    throw new Error(err.message);
  }
};

//this static function use for the find a single data with field
productInventorySchema.statics.findOneData = async function (options) {
  try {
    const { query = {} } = options;

    return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
  } catch (err) {
    throw new Error(err.message);
  }
};

productInventorySchema.statics.updateById = async function (id, data) {
  try {
    const result = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

    if (!result) {
      throw new Error(responseMessages.CategoryNotFound.message);
    }

    return result;
  } catch (err) {
    throw new Error(err.message);
  }
};
module.exports = mongoose.model("ProductInventory", productInventorySchema, "productInventories");
