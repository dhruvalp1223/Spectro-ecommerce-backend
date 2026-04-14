const Menu = require('../../models/MenuMaster');
const responseHandler = require("../../utils/responseHandler");

// Create a menu item
exports.addMenu = async (req, res) => {
    try {
        const { name, parentMenu, url,icon, order } = req.body;

        // Validate required fields
        if (!name || !order) {
            return responseHandler.errorResponse(res,'FieldRequired')
        }

        // Check for duplicate order under the same parent
        const existingMenu = await Menu.findOne({ parentMenu: parentMenu || null, order });
        if (existingMenu) {
            return responseHandler.errorResponse(res,'AlreadyExist');
        }

        // Create a new menu item
        const newMenu = new Menu({
            name,
            parentMenu: parentMenu || null,
            icon,
            url,
            order,
            createdBy:req.user.id
        });

        const savedMenu = await newMenu.save();
        responseHandler.successResponse(res, "Success", savedMenu);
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

exports.getAllMenus = async (req, res) => {
    try {
        const { page = 1, limit, menuName = ""} = req.query;

        const query = {};

        if (menuName.trim() !== "") {
            query.name = { $regex: menuName, $options: "i" }; 
        }
        // Fetch all menus matching the search term
        const menus = await Menu.find(query)
            .sort({ order: 1 }) // Sort menus by the order field
            .skip((page - 1) * limit)
            .limit(Number(limit))
            .populate('parentMenu', 'name') // Populate parent menu's name
            .lean();

            const totalRecords = await Menu.countDocuments(query);

        // Process each menu to compute the path
        const formattedMenusPromises = menus.map(async (menu) => {
            const path = await getMenuPath(menu); // Get the full path for each menu
            return {
                _id: menu._id,
                name: menu.name,
                url: menu.url,
                icon: menu.icon,
                order: menu.order,
                orderName:`${menu.order}-${menu.name}`,
                parentMenuName: menu.parentMenu?.name || null, // Parent menu's name
                status: menu.status, // Parent menu's name
                isDeleted: menu.isDeleted, // Parent menu's name
                path: path.join(" >> "), // Convert path array to string
            };
        });

        const formattedMenus = await Promise.all(formattedMenusPromises);

        responseHandler.successResponse(res, "Success", {menus:formattedMenus,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};

exports.getActiveMenus = async (req, res) => {
    try {

        const query = {isDeleted:false,status:1};

        // Fetch all menus matching the search term
        const menus = await Menu.find(query)
            .sort({ order: 1 }) // Sort menus by the order field
            .populate('parentMenu', 'name') // Populate parent menu's name
            .lean();


        // Process each menu to compute the path
        const formattedMenusPromises = menus.map(async (menu) => {
            const path = await getMenuPath(menu); // Get the full path for each menu
            return {
                _id: menu._id,
                name: menu.name,
                url: menu.url,
                icon: menu.icon,
                order: menu.order,
                orderName:`${menu.order}-${menu.name}`,
                parentMenuName: menu.parentMenu?.name || null, // Parent menu's name 
                path: path.join(" >> "), // Convert path array to string
            };
        });

        const formattedMenus = await Promise.all(formattedMenusPromises);

        responseHandler.successResponse(res, "Success",formattedMenus);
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

        const menu = await Menu.findById(id);
        if (!menu) {
            return responseHandler.errorResponse(res, 'MenuNotFound')
        }
        responseHandler.successResponse(res, "Success", menu);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


const checkForCircularDependency = async (currentId, parentId) => {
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
        const { name, parentMenu, url,icon, order,isDeleted } = req.body;

        const menu = await Menu.findById(id);
        if (!menu) {
            return responseHandler.errorResponse(res, 'MenuNotFound')
        }

        let parent = null;

        // If a parentMenu is provided, validate it
        if (parentMenu) {
            parent = await Menu.findById(parentMenu);
            if (!parent ) {

                return responseHandler.errorResponse(res, "BadRequest")
            }

            // Prevent setting the same menu as its parent
            if (parent._id.equals(id)) {
                return responseHandler.errorResponse(res, 'BadRequest')
            }

            // Check for circular dependencies
            const isCircular = await checkForCircularDependency(id, parentMenu);
            if (isCircular) {
                return responseHandler.errorResponse(res, 'BadRequest')
            }
        }

        // Update menu fields
        menu.name = name || menu.name;
        menu.parentMenu = parentMenu || menu.parentMenu;
        menu.url = url || menu.url;
        menu.icon = icon || menu.icon;
        menu.order = order || menu.order;
        menu.isDeleted = isDeleted || menu.isDeleted;
        menu.updatedAt = new Date();
        menu.updatedBy= req.user.id;

        const updatedMenu = await menu.save();
        responseHandler.successResponse(res, "Success", updatedMenu);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.MenuActiveDeActive = async (req, res) => {
    try {
      const { id, isDeleted } = req.body;
  
      if (!id) {
        return responseHandler.errorResponse(res, "BadRequest");
      }
  
      // Call the static method to deactivate the parent and child menus
      const updatedMenu = await Menu.ActiveDeActive(id, isDeleted);
  
      // Return success response
      return responseHandler.successResponse(res, "Success", updatedMenu);
    } catch (error) {
      return responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
  };
  





// Soft delete a menu
exports.deleteMenu = async (req, res) => {
    try {
        const { id } = req.params;

        // Find the menu to delete
        const menuToDelete = await Menu.findById(id);

        if (!menuToDelete) {
            return responseHandler.errorResponse(res,'MenuNotFound')
        }

        // Recursive function to mark all child menus as deleted
        const markChildrenAsDeleted = async (parentId) => {
            const childMenus = await Menu.find({ parentMenu: parentId });

            // Mark each child menu and recurse for its children
            for (const childMenu of childMenus) {
                childMenu.isDeleted = true;
                childMenu.updatedAt = new Date();
                await childMenu.save();
                await markChildrenAsDeleted(childMenu._id);
            }
        };

        // Mark the parent menu as deleted
        menuToDelete.isDeleted = true;
        menuToDelete.updatedAt = new Date();
        await menuToDelete.save();

        // Mark all child menus as deleted
        await markChildrenAsDeleted(menuToDelete._id);

        responseHandler.successResponse(res, "Success", menuToDelete);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};

