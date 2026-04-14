const RoleWisePermission = require('../../models/RolePermission');
const MenuModel = require('../../models/MenuMaster');
const mongoose = require("mongoose");
const responseHandler = require("../../utils/responseHandler");
const { ObjectId } = mongoose.Types;


exports.addOrUpdateRoleWisePermission = async (req, res) => {
    const { rolewisemenu, roleId } = req.body;

    try {
        if (!rolewisemenu || rolewisemenu.length === 0) {
            return responseHandler.errorResponse(res, "BadRequest");
        }

        const permissions = await Promise.all(
            rolewisemenu.map(async (menuData) => {
                const { menuId, canCreate, canView, canEdit, canDelete } = menuData;

                if (!mongoose.Types.ObjectId.isValid(menuId)) {
                    return null;
                }

                const menuObjectId = new mongoose.Types.ObjectId(menuId);

                let permission = await RoleWisePermission.findOne({
                    roleId,
                    menuId: menuObjectId
                });

                if (permission) {
                    permission.canCreate = canCreate ?? permission.canCreate;
                    permission.canView = canView ?? permission.canView;
                    permission.canEdit = canEdit ?? permission.canEdit;
                    permission.canDelete = canDelete ?? permission.canDelete;

                    await permission.save();
                } else {
                    permission = new RoleWisePermission({
                        roleId,
                        menuId: menuObjectId,
                        canCreate: canCreate || false,
                        canView: canView || false,
                        canEdit: canEdit || false,
                        canDelete: canDelete || false
                    });

                    await permission.save();
                }

                return permission;
            })
        );

        const validPermissions = permissions.filter((permission) => permission !== null);

        if (validPermissions.length === 0) {
            responseHandler.errorResponse(res, "NotValid");
        }

        responseHandler.successResponse(res,'Success',validPermissions);
    } catch (error) {
        return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getRoleWisePermissions = async (req, res) => {
    const { roleId } = req.params;

    try {
        // Validate roleId
        if (!mongoose.Types.ObjectId.isValid(roleId)) {
            return responseHandler.errorResponse(res, "InvalidRole");
        }

        const menus = await MenuModel.find({ isDeleted: false, status: 1, parentMenu: null }).sort({order:1}).lean();

        const subMenus = await MenuModel.find({
            isDeleted: false,
            status: 1,
            parentMenu: { $ne: null }, 
        }).sort({order:1}).lean();

        const permissions = await RoleWisePermission.find({ roleId })
            .select("menuId roleId canView canEdit canDelete canCreate")
            .lean();

        const getPermissionsForMenu = (menuId) => {
            const permission = permissions.find((perm) => perm.menuId.toString() === menuId.toString());
            return permission || { canView: false, canEdit: false, canDelete: false, canCreate: false };
        };

        const processSubMenus = (parentId) => {
            const menuSubmenus = subMenus.filter(submenu => submenu.parentMenu.toString() === parentId.toString());
            return menuSubmenus.map(submenu => ({
                menuId: submenu._id,
                name: submenu.name,
                url: submenu.url,
                icon: submenu.icon,
                ...getPermissionsForMenu(submenu._id),
                subMenus: processSubMenus(submenu._id), 
            }));
        };

        const menuWithPermissions = menus.map(menu => {
            const menuPermissions = getPermissionsForMenu(menu._id);
            const subMenusWithPermissions = processSubMenus(menu._id); 
            return {
                menuId: menu._id,
                roleId,
                name: menu.name,
                url: menu.url,
                icon: menu.icon,
                ...menuPermissions,
                subMenus: subMenusWithPermissions, // Attach submenus (with their permissions)
            };
        });

        // Remove duplicate menus by their menuId (to ensure uniqueness)
        const uniqueMenus = [];
        const seenMenuIds = new Set();

        menuWithPermissions.forEach(menu => {
            if (!seenMenuIds.has(menu.menuId.toString())) {
                uniqueMenus.push(menu);
                seenMenuIds.add(menu.menuId.toString());
            }
        });

        responseHandler.successResponse(res,'Success',uniqueMenus);
    } catch (error) {
        return  responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



// exports.getSidebarMenu = async (req, res) => {
//     try {
//         const { roleId } = req.query;

//         // Validate roleId
//         if (!mongoose.Types.ObjectId.isValid(roleId)) {
//             return responseHandler.errorResponse(res, "InvalidRole");
//         }
//         const permissions = await RoleWisePermission.find({ roleId }, '-__v -createdAt -isDeleted -status').populate('menuId');

//         const allMenus = await MenuModel.find({ status: 1 }, '-__v -createdAt -isDeleted -status -order').sort({ order: 1 });

//         const parentMenus = allMenus.filter((menu) => !menu.parentMenu);

//         const hasValidPermission = (permission) => 
//             permission && (permission.canCreate || permission.canView || permission.canDelete || permission.canEdit);

//         const getSubMenusWithPermissions = (parentMenu) => {
//             // Find submenus for this parent menu
//             const relatedSubMenus = allMenus.filter((subMenu) => subMenu.parentMenu?.toString() === parentMenu._id.toString());

//             return relatedSubMenus.map((subMenu) => {
//                 // Find the permission for this submenu
//                 const submenuPermission = permissions.find((p) => p.menuId.equals(subMenu._id));

//                 const validPermission = submenuPermission && hasValidPermission(submenuPermission);
//                 const validSubMenus = validPermission ? getSubMenusWithPermissions(subMenu) : [];

//                 return {
//                     ...subMenu.toObject(),
//                     subMenus: validSubMenus,
//                 };
//             }).filter((submenu) => hasValidPermission(permissions.find((p) => p.menuId.equals(submenu._id))));
//         };


//         const menusWithSubmenus = parentMenus.map((menu) => {
//             const menuPermission = permissions.find((p) => p.menuId.equals(menu._id));
//             const hasValidParentMenuPermission = hasValidPermission(menuPermission);

//             if (hasValidParentMenuPermission) {
//                 const accessibleSubMenus = getSubMenusWithPermissions(menu);

//                 return {
//                     ...menu.toObject(),
//                     subMenus: accessibleSubMenus,
//                 };
//             }
//             return null;
//         }).filter((menu) => menu !== null);

//         // Return the menu and submenu data
//         responseHandler.successResponse(res,'Success',menusWithSubmenus);

//     } catch (error) {
//         return responseHandler.errorResponse(res, "InternalServerError", error.message);
//     }
// };



// exports.getmenupermissionById = async (req, res) => {
//     try {
//         const { roleId, menuId } = req.query;

//         if (!mongoose.Types.ObjectId.isValid(menuId)) {
//             return responseHandler.errorResponse(res, "InvalidMenu");
//         }
//         if (!mongoose.Types.ObjectId.isValid(roleId) && roleId !== 'true') {
//             return res.status(400).json({ message: "Invalid roleId format." });
//         }

//         // Query to find the role permission by roleId and menuId
//         const rolePermission = await RoleWisePermission.findOne({
//             menuId: new mongoose.Types.ObjectId(menuId),
//             roleId: roleId !== 'true' ? new mongoose.Types.ObjectId(roleId) : undefined,
//         });

//         if (!rolePermission) {
//             return responseHandler.errorResponse(res, "NotFound");
//         }

//         if (roleId !== 'true') {
           
//          return responseHandler.successResponse(res,'Success',rolePermission);
//         }

//         responseHandler.successResponse(res,'Success',rolePermission);
//     } catch (error) {
//         return  responseHandler.errorResponse(res, "InternalServerError", error.message);
//     }
// };
