const Menu = require('../../models/FooterMenuMaster');
const responseHandler = require("../utils/responseHandler");

exports.addFooterMenu = async (req, res) => {
    try {
        const { name, parentMenu, route, order } = req.body;

        if (!name || !order) {
            return responseHandler.errorResponse(res, 'FieldRequired');
        }

        // Check for duplicate order under the same parent
        const existingMenu = await Menu.findOne({ parentMenu: parentMenu || null, order });
        if (existingMenu) {
            return responseHandler.errorResponse(res, 'AlreadyExist');
        }

        const newMenu = await Menu.createNew({ name, parentMenu: parentMenu || null, route, order,createdBy:req.user.id });
        responseHandler.successResponse(res, 'Success', newMenu);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



// Helper function to get the menu path
const getMenuPath = async (menu) => {
    const path = [];
    path.push(menu.name);

    if (menu.parentMenu) {
        const parentMenu = await Menu.findById(menu.parentMenu).lean();
        if (parentMenu) {
            if (!parentMenu.isDeleted) {
                const parentPath = await getMenuPath(parentMenu);
                path.unshift(...parentPath); // Add the parent path to the beginning
            } else {
                console.log(`Parent menu is deleted: ${parentMenu._id}`);
            }
        } else {
            console.log(`Parent menu not found for menu: ${menu.name}`);
        }
    }

    return path;
};

exports.getAllFooterMenus = async (req, res) => {
    try {
        const searchTerm = req.query.key || '';
        const { page = 1, limit, menuName = '' } = req.query;

        const query = {
            name: { $regex: menuName || searchTerm, $options: "i" },
        };

        const options = {
            limit: parseInt(limit),
            skip: (page - 1) * limit,
            sort: { order: 1 },
            query,
        };

        const menus = await Menu.getAll(query, options);

        const totalRecords = await Menu.countDocuments(query);
        const formattedMenusPromises = menus.map(async (menu) => {
            const path = await Menu.getCategoryPath(menu);
            return {
                ...menu,
                path: path.join(" >> "),
            };
        });

        const formattedMenus = await Promise.all(formattedMenusPromises);

        responseHandler.successResponse(res, 'Success', {
            menus: formattedMenus,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


// Get all menus
exports.getAllMenuSubMenu = async (req, res) => {
    try {
      // Fetch all menus that are not deleted and are active
      const menus = await Menu.find({ isDeleted: false, status: 1 })
        .sort({ order: 1 }) // Sort menus by their order
        .populate('subMenus', '-isDeleted -createdAt -updatedAt -__v') 
        .lean()
        .select('-isDeleted -createdAt -updatedAt -__v'); 

      const buildHierarchy = (menuList, parentId = null) =>
        menuList
          .filter(menu => String(menu.parentMenu || null) === String(parentId))
          .map(menu => ({
            name: menu.name,
            url: menu.url || null,
            icon: menu.icon || null,
            // iconComponent: menu.icon ? { name: menu.icon } : null,
            children: buildHierarchy(menuList, menu._id), // Recursive for submenus
          }));
  
      const hierarchicalMenus = buildHierarchy(menus);
  
      // Send hierarchical structure in response
      responseHandler.successResponse(res, 'Success', hierarchicalMenus);
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };



// Get a specific menu item by ID
exports.getMenuById = async (req, res) => {
    try {
        const { id } = req.params;

        const menu = await Menu.getById(id);
        responseHandler.successResponse(res, 'Success', menu);
    } catch (error) {
        return responseHandler.errorResponse(res, error.message || 'InternalServerError');
    }
};



const checkForCircularDependency = async (currentId, parentId) => {
    if (!parentId) return false; // No parent, no circular dependency
    if (currentId === parentId) return true;

    let parent = await Menu.findById(parentId);
    while (parent) {
        if (parent.parentMenu && parent.parentMenu.equals(currentId)) {
            return true; // Circular dependency found
        }
        parent = parent.parentMenu ? await Menu.findById(parent.parentMenu) : null;
    }
    return false;
};


// Update a menu item
exports.updateMenu = async (req, res) => {
    try {
        const { id } = req.body;
        const { name, parentMenu, route, order } = req.body;

        if (parentMenu) {
            const isCircular = await checkForCircularDependency(id, parentMenu);
            if (isCircular) {
                return responseHandler.errorResponse(res, 'CircularDependency');
            }
        }

        const updatedMenu = await Menu.updateById(id, { name, parentMenu, route, order, updatedBy:req.user.id  });
        responseHandler.successResponse(res, 'Success', updatedMenu);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.FooterMenuActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;

        // Validate input
        if (!id || typeof isDeleted !== 'boolean') {
            return responseHandler.errorResponse(res, 'InvalidInput');
        }

        // Find the menu item by ID
        const menu = await Menu.findById(id);
        if (!menu) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        // Update menu fields
        menu.isDeleted = isDeleted; // Explicitly set the value from the request
        menu.updatedAt = new Date();

        // Save the updated menu
        const updatedMenu = await menu.save();

        // Return success response
        return responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        console.error('Error updating menu:', error.message);
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};

