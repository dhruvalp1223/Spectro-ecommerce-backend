const mongoose = require("mongoose");
const responseMessages = require("../utils/responseMessages");

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, unique: true }, // Add order number field
    customerId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: false, ref: 'Customer' },
    productId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: false, ref: 'Product' },
    selectedProductAttributes: [{
        _id: false,
        productAttributeMappingId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'ProductAttributeMapping' },
        productAttributeValueMappingId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'ProductAttributeValueMapping' },
    }],
    shippingAddressId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: false, ref: 'ShippingAddress' },
    billingAddressId: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: false, ref: 'BillingAddress' },
    totalPrice: { type: Number, allowNullEmpty: false },
    orderStatus: {
        type: Number,
        default: 1,  // Could be Pending, Shipped, Delivered, etc.\
        // enum: ['Pending', 'Shipped', 'Delivered','Cancelled']
        enum: [1, 2, 3, 4], // 1: "Pending", 2: "Shipped", 3: "Delivered" ,4:"Cancelled"
    },
    isDeleted: { type: Boolean, default: false, allowNullEmpty: true },
    createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
    updatedAt: { type: Date, allowNullEmpty: true },
});

// Pre-save hook to generate order number
orderSchema.pre("save", async function (next) {
    if (!this.orderNumber) {
        const lastOrder = await this.constructor.findOne({}, {}, { sort: { createdAt: -1 } });
        let nextNumber = 1;

        if (lastOrder && lastOrder.orderNumber) {
            const lastNumber = parseInt(lastOrder.orderNumber.replace("#", ""), 10);
            nextNumber = lastNumber + 1;
        }

        this.orderNumber = `#${String(nextNumber).padStart(6, "0")}`; // Format as #000001
    }
    next();
});

orderSchema.statics.createNew = async function (data) {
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

// Static method to get  with filters
orderSchema.statics.getAll = async function (options = {}) {
    try {
        const { limit, skip = 0, sort = { createdAt: -1 }, query = {} } = options;

        return await this.find(query).sort(sort).skip(skip).limit(limit).select('-__v  -updatedAt -createdBy -updatedBy');
    } catch (err) {
        throw new Error(err.message);
    }
};

orderSchema.statics.getData = async function (options) {
    try {
        const { sort = { order: 1 }, query = {} } = options;

        return await this.find(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy").sort(sort);
    } catch (err) {
        throw new Error(err.message);
    }
};

orderSchema.statics.getById = async function (id) {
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

// Static method to update a 
orderSchema.statics.updateById = async function (id, data) {
    try {
        const updated = await this.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        if (!updated) {
            throw new Error(responseMessages.NotFound.message);
        }

        return updated;
    } catch (err) {
        throw new Error(err.message);
    }
};

// Static method to soft-delete a 
orderSchema.statics.softDeleteById = async function (id) {
    try {
        const result = await this.findById(id);

        if (!result) {
            throw new Error(responseMessages.NotFound.message);
        }
        result.isDeleted = true;
        result.updatedAt = new Date();
        await result.save();
        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};

orderSchema.statics.ActiveDeActive = async function (id, isDeleted) {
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

module.exports = mongoose.model("Order", orderSchema, "order");