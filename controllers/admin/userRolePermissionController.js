const UserRoleWisePermission = require('../../models/UserRolePermission');
const MenuModel = require('../../models/MenuMaster');
const mongoose = require("mongoose");
const responseHandler = require("../../utils/responseHandler");
const RolePermission = require('../../models/RolePermission');
const { ObjectId } = mongoose.Types;


exports.addOrUpdateUserRoleWisePermission = async (req, res) => {
    const { userrolewisemenu, roleId,userId } = req.body;

    try {
        if (!userrolewisemenu || userrolewisemenu.length === 0) {
            return responseHandler.errorResponse(res, "BadRequest");
        }

        const permissions = await Promise.all(
            userrolewisemenu.map(async (menuData) => {
                const { menuId, canCreate, canView, canEdit, canDelete } = menuData;

                if (!mongoose.Types.ObjectId.isValid(menuId)) {
                    return null;
                }

                const menuObjectId = new mongoose.Types.ObjectId(menuId);

                let permission = await UserRoleWisePermission.findOne({
                    userId,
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
                    permission = new UserRoleWisePermission({
                        userId,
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
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getUserRoleWisePermissions = async (req, res) => {
    const { roleId,userId } = req.query;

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

        const permissions = await UserRoleWisePermission.find({ roleId:roleId,userId:userId })
            .select("menuId roleId userId canView canEdit canDelete canCreate")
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
                userId,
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
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getUserSidebarMenu = async (req, res) => {
    try {
        const { roleId, userId } = req.query;

        // Validate roleId and userId
        if (!mongoose.Types.ObjectId.isValid(roleId)) {
            return responseHandler.errorResponse(res, "InvalidRole", "Invalid Role ID");
        }
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return responseHandler.errorResponse(res, "InvalidUserId", "Invalid User ID");
        }

        // Fetch user-specific permissions
        const userPermissions = await UserRoleWisePermission.find({ roleId, userId })
            .populate('menuId')
            .exec();

        // Fetch role-based permissions if no user-specific permissions are found
        if (!userPermissions.length) {
            const rolePermissions = await RolePermission.find({ roleId })
                .populate('menuId')
                .exec();

            // Merge rolePermissions with userPermissions (if needed, this step can be optimized)
            // In this case, we'll use role permissions as fallback when user permissions don't exist
            userPermissions.push(...rolePermissions);
        }

        // Fetch all menus (active menus only)
        const allMenus = await MenuModel.find({ status: 1, isDeleted: false }, '-__v -createdAt -isDeleted -status -order')
            .sort({ order: 1 })
            .exec();

        const parentMenus = allMenus.filter((menu) => !menu.parentMenu);

        // Helper function to check if a permission is valid
        const hasValidPermission = (permission) =>
            permission && (permission.canCreate || permission.canView || permission.canDelete || permission.canEdit);

        // Helper function to fetch submenus with valid permissions
        const getSubMenusWithPermissions = (parentMenu) => {
            const relatedSubMenus = allMenus.filter((subMenu) => subMenu.parentMenu?.toString() === parentMenu._id.toString());

            return relatedSubMenus.map((subMenu) => {
                const submenuPermission = userPermissions.find((p) => p.menuId.equals(subMenu._id));

                const validPermission = submenuPermission && hasValidPermission(submenuPermission);
                const validSubMenus = validPermission ? getSubMenusWithPermissions(subMenu) : [];

                return {
                    ...subMenu.toObject(),
                    subMenus: validSubMenus,
                };
            }).filter((submenu) => hasValidPermission(userPermissions.find((p) => p.menuId.equals(submenu._id))));
        };

        // Generate menus with submenus based on permissions
        const menusWithSubmenus = parentMenus.map((menu) => {
            const menuPermission = userPermissions.find((p) => p.menuId.equals(menu._id));
            const hasValidParentMenuPermission = hasValidPermission(menuPermission);

            if (hasValidParentMenuPermission) {
                const accessibleSubMenus = getSubMenusWithPermissions(menu);

                return {
                    ...menu.toObject(),
                    subMenus: accessibleSubMenus,
                };
            }
            return null;
        }).filter((menu) => menu !== null);

        // Return the filtered menu and submenu data
        responseHandler.successResponse(res, 'Success', menusWithSubmenus);

    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};




// exports.getUsermenupermissionById = async (req, res) => {
//     try {
//         const { userId, roleId, menuId } = req.query;

//         if (!mongoose.Types.ObjectId.isValid(menuId)) {
//             return responseHandler.errorResponse(res, "InvalidMenu");
//         }
//         if (!mongoose.Types.ObjectId.isValid(roleId) && roleId !== 'true') {
//             return res.status(400).json({ message: "Invalid roleId format." });
//         }

//         // First, try to find user-specific permissions
//         const userPermission = await UserRoleWisePermission.findOne({
//             menuId: new mongoose.Types.ObjectId(menuId),
//             userId: userId !== 'true' ? new mongoose.Types.ObjectId(userId) : undefined,
//         });

//         // If user-specific permission is not found, fallback to role-based permission
//         if (!userPermission) {
//             const rolePermission = await UserRoleWisePermission.findOne({
//                 menuId: new mongoose.Types.ObjectId(menuId),
//                 roleId:  new mongoose.Types.ObjectId(roleId),
//             });

//             if (!rolePermission) {
//                 return responseHandler.errorResponse(res, "NotFound");
//             }

//             return responseHandler.successResponse(res, 'Success', rolePermission);
//         }

//         // If user-specific permission is found, return it
//         return responseHandler.successResponse(res, 'Success', userPermission);

//     } catch (error) {
//         responseHandler.errorResponse(res, "InternalServerError", error.message);
//     }
// };


exports.getUsermenupermissionById = async (req, res) => {
    try {
        const { menuName } = req.query;

        if (!menuName) {
            return responseHandler.errorResponse(res, "RequiredField");
        }

        // Find the menuId using menuName
        const menu = await MenuModel.findOne({ name: menuName });

        if (!menu) {
            return responseHandler.errorResponse(res, "MenuNotFound");
        }

        const menuId = menu._id;


        // First, try to find user-specific permissions
        const userPermission = await UserRoleWisePermission.findOne({
            menuId: new mongoose.Types.ObjectId(menuId),
            userId: req.user.id !== "true" ? new mongoose.Types.ObjectId(req.user.id) : undefined,
        });

        // If user-specific permission is not found, fallback to role-based permission
        if (!userPermission) {
            const rolePermission = await UserRoleWisePermission.findOne({
                menuId: new mongoose.Types.ObjectId(menuId),
                roleId: new mongoose.Types.ObjectId(req.user.roleId),
            });

            if (!rolePermission) {
                return responseHandler.errorResponse(res, "NotFound");
            }

            return responseHandler.successResponse(res, "Success", rolePermission);
        }

        return responseHandler.successResponse(res, "Success", userPermission);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};