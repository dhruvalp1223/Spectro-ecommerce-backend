const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userrolepermissionSchema = new Schema({
    roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'RoleMaster', allowNullEmpty: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', allowNullEmpty: false },
    menuId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuMaster", allowNullEmpty: true },  // The menu or submenu ID
    canView: { type: Boolean, default: false, allowNullEmpty: true },
    canEdit: { type: Boolean, default: false, allowNullEmpty: true },
    canDelete: { type: Boolean, default: false, allowNullEmpty: true },
    canCreate: { type: Boolean, default: false, allowNullEmpty: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true, ref: 'AdminUser' },
    createdAt: { type: Date, default: Date.now, allowNullEmpty: true },
    updatedAt: { type: Date, default: Date.now, allowNullEmpty: true }
});

module.exports = mongoose.model("userrolePermission", userrolepermissionSchema);