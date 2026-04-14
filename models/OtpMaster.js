const mongoose = require('mongoose');
const { Schema } = mongoose;

const otpSchema = new Schema({
  email: { 
    type: String, 
    allowNullEmpty: false
  },
  otp: { 
    type: String, 
    allowNullEmpty: false
  },
  expires: { 
    type: Date, 
    allowNullEmpty: true
  },
  activity: {
    type: Number,
    enum: [1, 2, 3], // 1: "register", 2: "forgotpassword", 3: "setPIN"
    allowNullEmpty: true
  }
}, { timestamps: true });

// Optional: Create an index for faster lookup
otpSchema.index({ user_id: 1 });

module.exports = mongoose.model('OtpMaster', otpSchema,'otpMaster');