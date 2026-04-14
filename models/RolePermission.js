const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const rolepermissionSchema = new Schema({
    roleId:  { type: mongoose.Schema.Types.ObjectId, ref: 'RoleMaster' ,allowNullEmpty: false},
    menuId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuMaster",allowNullEmpty: true},  // The menu or submenu ID
    canView: { type: Boolean, default: false,allowNullEmpty: true },
    canEdit: { type: Boolean, default: false ,allowNullEmpty: true},
    canDelete: { type: Boolean, default: false,allowNullEmpty: true },
    canCreate: { type: Boolean, default: false ,allowNullEmpty: true},
    createdBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true,ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, allowNullEmpty: true ,ref: 'AdminUser' },
    createdAt: { type: Date, default: Date.now ,allowNullEmpty: true},
    updatedAt: { type: Date, default: Date.now ,allowNullEmpty: true}
});

const Permission = mongoose.model("rolePermission", rolepermissionSchema);
module.exports = Permission;