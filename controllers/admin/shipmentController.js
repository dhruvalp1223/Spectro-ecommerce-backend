const Shipment = require("../../models/Shipment");
const Order = require("../../models/Order");
const mongoose = require('mongoose')
const responseHandler = require("../../utils/responseHandler");

// Add 
exports.addShipment = async (req, res) => {
    try {
      const { orderId, trackingNumber, adminComment, shipped, delivered } = req.body;
  
      // Build the creation object with the common fields
      const newShipment = {
        orderId,
        trackingNumber,
        adminComment,
        // You can default to false or leave them undefined if not provided
        shipped: shipped || false,
        delivered: delivered || false,
        createdAt: Date.now(),
      };
  
      // If shipped is true, add shippedDate
      if (shipped === true) {
        newShipment.shippedDate = Date.now();
      }
  
      // If delivered is true, add deliveredDate
      if (delivered === true) {
        newShipment.deliveredDate = Date.now();
      }
  
      const createNew = await Shipment.createNew(newShipment);
      responseHandler.successResponse(res, 'AddSuccess', createNew);
    } catch (error) {
      responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };
  


exports.getAllShipment = async (req, res) => {
    try {
        const { page = 1, limit, orderId } = req.query;

        const query = orderId ? { orderId } : {}; // Apply filter only if orderId is provided
        const skip = (page - 1) * limit;

        // Fetch shipments

        const shipments = await Shipment.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        // Extract unique order IDs from shipments
        const orderIds = shipments.map(shipment => shipment.orderId);

        // Fetch orders in one query
        const orders = await Order.find({ _id: { $in: orderIds } }, { _id: 1, orderNumber: 1 });

        // Create a mapping of orderId -> orderNumber
        const orderMap = orders.reduce((acc, order) => {
            acc[order._id] = order.orderNumber;
            return acc;
        }, {});

        // Attach orderNumber to shipments
        const shipmentsWithOrderNumber = shipments.map(shipment => ({
            ...shipment.toObject(),
            orderNumber: orderMap[shipment.orderId] || "N/A", // Default to "N/A" if order not found
        }));

        // Count total records
        const totalRecords = await Shipment.countDocuments(query);

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            shipments: shipmentsWithOrderNumber,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getShipmentById = async (req, res) => {
  try {
      const { id } = req.params;
      if (!id) {
          return responseHandler.errorResponse(res, 'InvalidRequest');
      }

      const shipment = await Shipment.aggregate([
          { $match: { _id: new mongoose.Types.ObjectId(id) } },
          {
              $lookup: {
                  from: "order", // Name of the Order collection
                  localField: "orderId",
                  foreignField: "_id",
                  as: "orderDetails"
              }
          },
          {
              $addFields: {
                  orderNumber: { $arrayElemAt: ["$orderDetails.orderNumber", 0] }
              }
          },
          {
              $project: {
                  orderDetails: 0 // Remove the orderDetails array from response
              }
          }
      ]);

      if (!shipment.length) {
          return responseHandler.errorResponse(res, 'NoDataFound');
      }

      return responseHandler.successResponse(res, 'GetDataByIdSuccess', shipment[0]);
  } catch (error) {
      console.error("Error in getShipmentById:", error);
      return responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


// Update 
exports.updateShipment = async (req, res) => {
    try {
      const { id, orderId, trackingNumber,shippedDate, adminComment,deliveredDate, shipped, delivered } = req.body;
  
      if (!id) {
        return responseHandler.errorResponse(res, 'InvalidRequest');
      }
  
      // Build the update object with common fields
      const updateObj = {
        orderId,
        trackingNumber,
        adminComment,
        shippedDate,
        deliveredDate,
        updatedAt: Date.now(),
      };
  
      // Set shipped and shippedDate if shipped is true
      if (shipped === true) {
        updateObj.shipped = true;
        updateObj.shippedDate = Date.now();
      }
  
      // Set delivered and deliveredDate if delivered is true
      if (delivered === true) {
        updateObj.delivered = true;
        updateObj.deliveredDate = Date.now();
      }
  
      // Perform the update
      const updated = await Shipment.updateById(id, updateObj);
  
      if (!updated) {
        return responseHandler.errorResponse(res, 'NotFound');
      }
  
      responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
      return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
  };
  

exports.ShipmentActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await Shipment.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};