const OrderNotes = require("../../models/OrderNote");
const mongoose = require("mongoose");
const responseHandler = require("../../utils/responseHandler");
const path = require("path");
const fs = require("fs");
// Add 

exports.addOrderNote = async (req, res) => {
  try {
    const {orderId, note, displayToCustomer } = req.body;
    const orderNotesImage = req.file ? req.file.originalname : null;

    const newData = await OrderNotes.createNew({
        orderId,
        note,
        displayToCustomer,
        orderNotesImage,
    });
    responseHandler.successResponse(res, 'AddSuccess', newData);
  } catch (error) {
    responseHandler.errorResponse(res, 'InternalServerError', error.message)
  }
};


exports.getAllOrderNotes = async (req, res) => {
  try {
    const { page = 1, limit,orderId } = req.query;

    const query = {orderId};

    const skip = (page - 1) * limit;

    const totalRecords = await OrderNotes.countDocuments(query);

    const orderNotes = await OrderNotes.getAll({
      limit: Number(limit),
      skip,
      sort: { order: 1 },
      query,
    });

    const orderNotesWithImages = orderNotes.map((ordernote) => ({
      ...ordernote.toObject(),
      orderNotesImage: ordernote.orderNotesImage
        ? `orderNotesImages/${ordernote.orderNotesImage}`
        : null,
    }));

    responseHandler.successResponse(res, "GetAllDataSuccess", {
    orderNotes: orderNotesWithImages,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / limit),
    });
  } catch (error) {
    responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};


exports.OrderNoteActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await OrderNotes.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.downloadOrderNotesImage = async (req, res) => {
  try {
      const { id } = req.params;

      // Find the order note by ID
      const orderNote = await OrderNotes.findById(id);

      if (!orderNote || !orderNote.orderNotesImage) {
          return responseHandler.errorResponse(res, "NotFound");
      }

      // Define file path
      const filePath = path.join(__dirname, "../../uploads/orderNotesImages", orderNote.orderNotesImage);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
          return responseHandler.errorResponse(res, "NotFound");
      }

      // Send file for download
      res.download(filePath, orderNote.orderNotesImage, (err) => {
          if (err) {
              console.error("Error downloading file:", err);
              responseHandler.errorResponse(res, err.message);
          }
      });

  } catch (error) {
      console.error("Error:", error.message);
      responseHandler.errorResponse(res, "InternalServerError", error.message);
  }
};