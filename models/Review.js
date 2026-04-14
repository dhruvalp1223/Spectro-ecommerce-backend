const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer', allowNullEmpty: false
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product', allowNullEmpty: false
    },
    title: {
        type: String,
        maxlength: 100, allowNullEmpty: true
    },
    description: {
        type: String,
        maxlength: 1000, allowNullEmpty: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5, allowNullEmpty: true
    },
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
    createdAt: {
        type: Date,
        default: Date.now, allowNullEmpty: true
    },
    updatedAt: {
        type: Date, allowNullEmpty: true
    }
});

reviewSchema.statics.createNew = async function (data) {
    try {
        const result = new this(data);
        await result.save();
        return result;
    } catch (err) {
        throw new Error(err.message);
    }
};

// Static method to calculate the average rating for a product
reviewSchema.statics.getAverageRating = async function (productId) {
  try {
      // Ensure productId is an ObjectId instance
      const objectId = new mongoose.Types.ObjectId(productId);

      // Fetch all reviews for the given productId
      const reviews = await this.aggregate([
          { $match: { productId: objectId, isDeleted: false, status: 1 } },
          { $group: { _id: null, averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
      ]);

      // If there are no reviews, return null for averageRating and 0 for reviewCount
      if (reviews.length === 0) {
          return { averageRating: null, reviewCount: 0 };
      }

      // Round the averageRating to one decimal place
      const roundedAverageRating = parseFloat(reviews[0].averageRating.toFixed(1));

      return {
          averageRating: roundedAverageRating,
          reviewCount: reviews[0].reviewCount
      };
  } catch (error) {
      throw error.message;
  }
};

//get data without Pagination
reviewSchema.statics.getData = async function (options) {
    try {
      const { sort = { createdAt: -1 }, query = {} } = options;
  
      return await this.find(query, "-__v -createdAt -updatedAt").sort(sort);
    } catch (err) {
      throw new Error(err.message);
    }
  };

//this static function use for the find a single data with field
reviewSchema.statics.findOneData = async function (options) {
    try {
        const { query = {} } = options;

        return await this.findOne(query, "-__v -createdAt -isDeleted -status -updatedAt -createdBy -updatedBy");
    } catch (err) {
        throw new Error(err.message);
    }
};

module.exports= mongoose.model('Review', reviewSchema, 'reviews');