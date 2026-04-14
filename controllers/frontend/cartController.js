const Cart = require('../../models/Cart')

// Remove item from cart
exports.removeItemFromCart = async (req, res) => {
    try {
        const { customerId,productId } = req.body;

        // Find the cart for the given customerId
        const query = customerId ;
        const cart = await Cart.findOne(query);
        if (!cart) return  responseHandler.errorResponse(res, "NotFound");

        const itemIndex = cart.items.findIndex(item => 
            item.productId.equals(productId)
        );

        if (itemIndex === -1) return responseHandler.errorResponse(res, "NotFound");

        cart.items.splice(itemIndex, 1);

        
        // Save the updated cart
        await cart.save();

        // Respond with the updated cart
        responseHandler.successResponse(res, 'Success', cart);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

// cart (clear cart)
exports.clearCart = async (req, res) => {
    try {
        const { customerId } = req.params;
        const query = customerId 
        const cart = await Cart.findOne(query);
        if (!cart) return  responseHandler.errorResponse(res, "NotFound");

        // Clear the items array (remove all items from the cart)
        cart.items = [];

        // Save the updated cart
        await cart.save();


        responseHandler.successResponse(res, 'Success', cart);
    } catch (error) {
        console.error(error);
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};