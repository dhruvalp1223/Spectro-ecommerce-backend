const Customer = require("../../models/Customer");
const Order = require("../../models/Order");
const CustomerAddress = require("../../models/CustomerAddress");
const bcrypt = require("bcryptjs");
const responseHandler = require("../../utils/responseHandler");
const Country = require("../../models/Country");
const State = require("../../models/State");
const Product = require("../../models/Product");
const ProductAttributeMapping = require("../../models/ProductAttributeMapping");
const ProductAttributeValueMapping = require("../../models/ProductAttributeValueMapping");
const ProductAttribute = require("../../models/ProductAttribute");
const MultiMediaImage = require("../../models/MultiMediaImage");
const ProductAttributePredefinedValueMapping = require("../../models/ProductAttributeValueMapping");
const ShippingAddress = require("../../models/ShippingAddress");
const BillingAddress = require("../../models/BillingAddress");
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const puppeteer = require("puppeteer");
const {sendEmailWithAttachment} =  require('../../utils/mailer')





exports.addOrder = async (req, res) => {
    try {
        const { customerId, productId, selectedProductAttributes, selectedShippingAddressId, selectedBillingAddressId, totalPrice } = req.body;

        // Fetch selected shipping address from CustomerAddress
        const shippedCustomerAddress = await CustomerAddress.findById(selectedShippingAddressId);
        if (!shippedCustomerAddress) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        // Create new shipping address from CustomerAddress
        const shippedOrderAddress = await ShippingAddress.create({ ...shippedCustomerAddress.toObject(), _id: undefined });

        // Fetch selected billing address from CustomerAddress
        const billingCustomerAddress = await CustomerAddress.findById(selectedBillingAddressId);
        if (!billingCustomerAddress) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        // Create new billing address from CustomerAddress
        const billingOrderAddress = await BillingAddress.create({ ...billingCustomerAddress.toObject(), _id: undefined });

        // Create new order
        const newOrder = await Order.create({
            customerId,
            productId,
            selectedProductAttributes,
            shippingAddressId: shippedOrderAddress._id,
            billingAddressId: billingOrderAddress._id,
            totalPrice
        });

        // Send invoice email but do not send a response inside it
        sendInvoiceEmail({ params: { orderId: newOrder._id } })
        .then(result => {
            if (!result.success) {
                console.error("Failed to send invoice email:", result.message);
            }
        })
        .catch(error => {
            console.error("Error sending invoice email:", error);
        });
        responseHandler.successResponse(res, 'AddSuccess', newOrder);

    } catch (error) {
        responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};

const sendInvoiceEmail = async (req, res) => {
    try {
        const { orderId } = req.params;

        // Fetch Order Details
        const order = await Order.findById(orderId)
            .populate("customerId", "firstName lastName email contact")
            .populate({
                path: "productId",
                select: "productName manufacturerId price",
                populate: { path: "manufacturerId", select: "name" },
            })
            .populate("shippingAddressId billingAddressId", " phoneNumber email firstName lastName address1 street city state country zipCode")
            .populate("selectedProductAttributes.productAttributeMappingId", "productAttributeId")
            .populate({
                path: "selectedProductAttributes.productAttributeMappingId",
                populate: {
                    path: "productAttributeId",
                    select: "productAttributeName"
                }
            })
            .populate("selectedProductAttributes.productAttributeValueMappingId", "name");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Fetch the first product image
        const productImage = await MultiMediaImage.findOne({ productId: order.productId._id });

        // Prepare product attributes data
        let productAttributesHtml = "";
        order.selectedProductAttributes.forEach(attr => {
            productAttributesHtml += `
${attr.productAttributeMappingId.productAttributeId?.productAttributeName || "N/A"} :
${attr.productAttributeValueMappingId?.name || "N/A"}
            `;
        });

        // Prepare invoice data
        const htmlTemplate = fs.readFileSync(path.join(__dirname, "../../utils/HtmlTemplate/invoice.html"), "utf8");

        const productImageHtml = productImage
            ? `<img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, "../../uploads/multimediaImages", productImage.multimediaImage)).toString('base64')}" width="100" height="100" />`
            : "<p>No Image Available</p>";

        const productRows = `
            <tr>
                <td>1</td>
                <td>${productImageHtml}</td>
                <td>${order.productId.productName}</td>
                <td>${productAttributesHtml}</td>
            </tr>
        `;

        const invoiceHtml = htmlTemplate
            .replace("{{orderNumber}}", order.orderNumber)
            .replace("{{orderDate}}", new Date(order.createdAt).toLocaleDateString())
            .replace("{{customerName}}", `${order.customerId.firstName} ${order.customerId.lastName}`)
            .replace("{{customerEmail}}", order.customerId.email)
            .replace("{{customerPhone}}", order.customerId.contact)

            // Billing Information
            .replace("{{billingEmail}}", order.billingAddressId?.email || "N/A")
            .replace("{{billingName}}", `${order.billingAddressId?.firstName} ${order.billingAddressId?.lastName}` || "N/A")
            .replace("{{billingPhone}}", order.billingAddressId?.phoneNumber || "N/A")
            .replace("{{billingAddress}}", order.billingAddressId ?
                `${order.billingAddressId.address1}, ${order.billingAddressId.city}, ${order.billingAddressId.state}, ${order.billingAddressId.country}, ${order.billingAddressId.zipCode}` : "N/A")
            .replace("{{paymentMethod}}", order.paymentMethod || "N/A")

            // Shipping Information
            .replace("{{shippingEmail}}", order.shippingAddressId?.email || "N/A")
            .replace("{{shippingName}}", `${order.shippingAddressId?.firstName} ${order.shippingAddressId?.lastName}` || "N/A")
            .replace("{{shippingPhone}}", order.shippingAddressId?.phoneNumber || "N/A")
            .replace("{{shippingAddress}}", order.shippingAddressId ?
                `${order.shippingAddressId.address1}, ${order.shippingAddressId.city}, ${order.shippingAddressId.state}, ${order.shippingAddressId.country}, ${order.shippingAddressId.zipCode}` : "N/A")
            .replace("{{shippingMethod}}", order.shippingMethod || "N/A")

            .replace("{{productRows}}", productRows)
            .replace("{{totalPrice}}", order.totalPrice.toFixed(2));

        // Generate PDF
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setContent(invoiceHtml);
        const pdfPath = path.join(__dirname, `../../uploads/invoices/invoice-${order.orderNumber}.pdf`);
        await page.pdf({ path: pdfPath, format: "A4" });

        await browser.close();

        // Send Email with PDF
    // Send Email with PDF
    const subject = `Invoice for Order ${order.orderNumber}`;
    const emailBody = `<p>Dear ${order.customerId.firstName},</p>
                       <p>Thank you for shopping with us!</p>`;

    await sendEmailWithAttachment(order.customerId.email, subject, emailBody, pdfPath);

    return { success: true, message: "Invoice email sent successfully" };


    } catch (error) {
        console.error("Error generating invoice:", error);
        return { success: false, message: "Failed to generate invoice" };
    }
};


// exports.generatePDF = async (order, customer, totalPrice) => {
//     try {
//       const invoiceHtmlTemplate = fs.readFileSync(
//         path.join(__dirname, "../../utils/HtmlTemplate/invoice.html"),
//         "utf8"
//       );
  
//       const invoiceHtml = invoiceHtmlTemplate
//         .replace("{{orderNumber}}", order._id)
//         .replace("{{orderDate}}", new Date().toLocaleDateString())
//         .replace("{{customerName}}", `${customer.firstName} ${customer.lastName}`)
//         .replace("{{totalPrice}}", totalPrice.toFixed(2));
  
//       const browser = await puppeteer.launch();
//       const page = await browser.newPage();
//       await page.setContent(invoiceHtml);
  
//       const pdfPath = path.join(__dirname, `../../uploads/invoices/invoice-${order._id}.pdf`);
//       await page.pdf({ path: pdfPath, format: "A4" });
//       await browser.close();
  
//       return pdfPath;
//     } catch (error) {
//       console.error("Error generating invoice PDF:", error);
//       throw error;
//     }
//   };



exports.getOrdersByCustomerId = async (req, res) => {
    try {
        const { customerId } = req.query;

        // Fetch customer details
        const customer = await Customer.findById(customerId).select('firstName lastName');
        if (!customer) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Fetch orders for the given customerId
        const orders = await Order.find({ customerId, isDeleted: false }).select('-__v -updatedAt -isDeleted');


        // Extract required IDs
        const productIds = orders.map(order => order.productId);
        const shippingAddressIds = orders.map(order => order.shippingAddressId);
        const billingAddressIds = orders.map(order => order.billingAddressId);
        const productAttributeMappingIds = orders.flatMap(order => order.selectedProductAttributes.map(attr => attr.productAttributeMappingId));
        const productAttributeValueMappingIds = orders.flatMap(order => order.selectedProductAttributes.map(attr => attr.productAttributeValueMappingId));

        // Fetch product details
        const products = await Product.find({ _id: { $in: productIds } }).select('productName price');

        // Fetch shipping and billing addresses from correct models
        const shippingAddresses = await ShippingAddress.find({ _id: { $in: shippingAddressIds } }).select('address1 city stateId countryId email firstName lastName address2');
        const billingAddresses = await BillingAddress.find({ _id: { $in: billingAddressIds } }).select('address1 city stateId countryId email firstName lastName address2');

        // Fetch multimedia images
        const multimediaImages = await MultiMediaImage.aggregate([
            { $match: { productId: { $in: productIds }, isDeleted: false } },
            { $sort: { order: -1 } },
            { $group: { _id: "$productId", firstImage: { $first: "$multimediaImage" } } }
        ]);

        // Fetch product attributes and attribute values
        const productAttributeMappings = await ProductAttributeMapping.find({ _id: { $in: productAttributeMappingIds } })
            .populate('productAttributeId', 'productAttributeName')
            .select('productAttributeId');

        const productAttributeValues = await ProductAttributePredefinedValueMapping.find({ _id: { $in: productAttributeValueMappingIds } })
            .select('name');

        // Convert results to object maps for quick lookup
        const productMap = Object.fromEntries(products.map(p => [p._id.toString(), p]));
        const shippingAddressMap = Object.fromEntries(shippingAddresses.map(a => [a._id.toString(), a]));
        const billingAddressMap = Object.fromEntries(billingAddresses.map(a => [a._id.toString(), a]));
        const imageMap = Object.fromEntries(multimediaImages.map(img => [img._id.toString(), img.firstImage]));
        const attributeMap = Object.fromEntries(productAttributeMappings.map(attr => [attr._id.toString(), attr.productAttributeId?.productAttributeName || ""]));
        const attributeValueMap = Object.fromEntries(productAttributeValues.map(attr => [attr._id.toString(), attr.name || ""]));

        // Format final response
        const formattedOrders = orders.map(order => ({
            _id: order._id,
            customerId: order.customerId,
            orderNumber: order.orderNumber,

            customerName: `${customer.firstName} ${customer.lastName}`,
            product: {
                ...productMap[order.productId.toString()]?.toObject() || null,
                productImage: `multimediaImages/${imageMap[order.productId.toString()]}` || null
            },
            selectedProductAttributes: order.selectedProductAttributes.map(attr => ({
                productAttributeMappingId: attr.productAttributeMappingId,
                productAttributeName: attributeMap[attr.productAttributeMappingId.toString()] || null,
                productAttributeValueMappingId: attr.productAttributeValueMappingId,
                productAttributeMappingValueName: attributeValueMap[attr.productAttributeValueMappingId.toString()] || null
            })),
            shippingAddress: shippingAddressMap[order.shippingAddressId.toString()] || null,
            billingAddress: billingAddressMap[order.billingAddressId.toString()] || null,
            totalPrice: order.totalPrice,
            orderStatus: order.orderStatus,
            createdAt: order.createdAt,
        }));

        responseHandler.successResponse(res, "Success", formattedOrders);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.body;

        let orderStatus;

        const order = await Order.updateById(orderId, { orderStatus: 4 });
        if (!order) return responseHandler.errorResponse(res, 'NotFound');

        responseHandler.successResponse(res, 'Success', order);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};



exports.generateInvoicePDF = async (req, res) => {
    try {
        const { orderId } = req.params;

        // Fetch Order Details
        const order = await Order.findById(orderId)
            .populate("customerId", "firstName lastName email contact")
            .populate({
                path: "productId",
                select: "productName manufacturerId price",
                populate: { path: "manufacturerId", select: "name" },
            })
            .populate("shippingAddressId billingAddressId", " phoneNumber email firstName lastName address1 street city state country zipCode")
            .populate("selectedProductAttributes.productAttributeMappingId", "productAttributeId")
            .populate({
                path: "selectedProductAttributes.productAttributeMappingId",
                populate: {
                    path: "productAttributeId",
                    select: "productAttributeName"
                }
            })
            .populate("selectedProductAttributes.productAttributeValueMappingId", "name")


        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Fetch the first product image
        const productImage = await MultiMediaImage.findOne({ productId: order.productId._id });

        // Prepare product attributes data
        let productAttributesHtml = "";
        order.selectedProductAttributes.forEach(attr => {
            productAttributesHtml += `
${attr.productAttributeMappingId.productAttributeId?.productAttributeName || "N/A"} :
${attr.productAttributeValueMappingId?.name || "N/A"}
            <br>`;
        });

        // Prepare invoice data
        const htmlTemplate = fs.readFileSync(path.join(__dirname, "../../utils/HtmlTemplate/invoice.html"), "utf8");

        const productImageHtml = productImage
            ? `<img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, "../../uploads/multimediaImages", productImage.multimediaImage)).toString('base64')}" width="100" height="100" />`
            : "<p>No Image Available</p>";

        const productRows = `
            <tr>
                <td>1</td>
                <td>${productImageHtml}</td>
                <td>${order.productId.productName}</td>
                <td>${productAttributesHtml}</td>
            </tr>
        `;

        const invoiceHtml = htmlTemplate
            .replace("{{orderNumber}}", order.orderNumber)
            .replace("{{orderDate}}", new Date(order.createdAt).toLocaleDateString())
            .replace("{{customerName}}", `${order.customerId.firstName} ${order.customerId.lastName}`)
            .replace("{{customerEmail}}", order.customerId.email)
            .replace("{{customerPhone}}", order.customerId.contact)

            // Billing Information
            .replace("{{billingEmail}}", order.billingAddressId?.email || "N/A")
            .replace("{{billingName}}", `${order.billingAddressId?.firstName} ${order.billingAddressId?.lastName}` || "N/A")
            .replace("{{billingPhone}}", order.billingAddressId?.phoneNumber || "N/A")
            .replace("{{billingAddress}}", order.billingAddressId ?
                `${order.billingAddressId.address1}, ${order.billingAddressId.city}, ${order.billingAddressId.state}, ${order.billingAddressId.country}, ${order.billingAddressId.zipCode}` : "N/A")
            .replace("{{paymentMethod}}", order.paymentMethod || "N/A")

            // Shipping Information
            .replace("{{shippingEmail}}", order.shippingAddressId?.email || "N/A")
            .replace("{{shippingName}}", `${order.shippingAddressId?.firstName} ${order.shippingAddressId?.lastName}` || "N/A")
            .replace("{{shippingPhone}}", order.shippingAddressId?.phoneNumber || "N/A")
            .replace("{{shippingAddress}}", order.shippingAddressId ?
                `${order.shippingAddressId.address1}, ${order.shippingAddressId.city}, ${order.shippingAddressId.state}, ${order.shippingAddressId.country}, ${order.shippingAddressId.zipCode}` : "N/A")
            .replace("{{shippingMethod}}", order.shippingMethod || "N/A")

            .replace("{{productRows}}", productRows)
            // .replace("{{productAttributes}}", productAttributesHtml)
            .replace("{{totalPrice}}", order.totalPrice.toFixed(2));

        // Generate PDF
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setContent(invoiceHtml);
        const pdfPath = path.join(__dirname, `../../uploads/invoices/invoice-${order.orderNumber}.pdf`);
        await page.pdf({ path: pdfPath, format: "A4" });

        await browser.close();

        // Send PDF
        res.download(pdfPath, `invoice-${order.orderNumber}.pdf`, (err) => {
            if (err) {
                console.error("Error sending file:", err);
                res.status(500).json({ message: "Error generating invoice" });
            }
        });

    } catch (error) {
        console.error("Error generating invoice:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
