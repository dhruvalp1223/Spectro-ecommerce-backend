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
const BillingAddress = require("../../models/BillingAddress");
const ShippingAddress = require("../../models/ShippingAddress");
const mongoose = require('mongoose');
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
const puppeteer = require("puppeteer");




exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit , billingPhoneNumber, billingEmailAddress, productName, billingLastName, warehouseId, orderStatus } = req.query;

        // const searchTitle = title.trim();

        let query = {};

        // if (searchTitle.length > 0) {
        //     query.title = { $regex: searchTitle, $options: "i" };  
        // }

          // Search filters
          if (billingPhoneNumber || billingEmailAddress || billingLastName) {
            const billingFilters = {};

            if (billingPhoneNumber) {
                if (!/^\d+$/.test(billingPhoneNumber)) {
                    return responseHandler.errorResponse(res, "InvalidRequest");
                }
                billingFilters.phoneNumber = Number(billingPhoneNumber); // Ensure it's a number
            }
            if (billingEmailAddress) {
                billingFilters.email = { $regex: billingEmailAddress, $options: "i" };
            }
            if (billingLastName) {
                billingFilters.lastName = { $regex: billingLastName, $options: "i" };
            }

            // Find billing address IDs that match the filters
            const billingAddresses = await BillingAddress.find(billingFilters).select('_id');
            query.billingAddressId = { $in: billingAddresses.map(addr => addr._id) };
        }

        if (productName) {
            const products = await Product.find({ productName: { $regex: productName, $options: "i" } }).select('_id');
            query.productId = { $in: products.map(prod => prod._id) };
        }

        if (warehouseId) {
            const productIds = await Product.find({ warehouseId: new mongoose.Types.ObjectId(warehouseId) }).select("_id");
            query.productId = { $in: productIds.map(prod => prod._id) };
        }

        if (orderStatus) {
            query.orderStatus = Number(orderStatus);
        }


        const skip = (page - 1) * limit;

        const totalRecords = await Order.countDocuments(query);

        const orders = await Order.getAll({
            limit: Number(limit),
            skip,
            sort: { _id: 1 },
            query,
        });

        // Fetch customer details
        const customerIds = orders.map(order => order.customerId);
        const customers = await Customer.find({ _id: { $in: customerIds } }).select('firstName lastName email');


        // Extract required IDs
        const productIds = orders.map(order => order.productId);
        // const addressIds = orders.flatMap(order => [order.shippingAddressId, order.billingAddressId]);
        const shippingaddressIds = orders.flatMap(order => [order.shippingAddressId, order.billingAddressId]);
        const billingaddressIds = orders.flatMap(order => [order.shippingAddressId, order.billingAddressId]);

        const productAttributeMappingIds = orders.flatMap(order => order.selectedProductAttributes.map(attr => attr.productAttributeMappingId));
        const productAttributeValueMappingIds = orders.flatMap(order => order.selectedProductAttributes.map(attr => attr.productAttributeValueMappingId));

        // Fetch product, address, and multimedia images
        const products = await Product.find({ _id: { $in: productIds } }).select('productName price'); 
        const billingaddresses = await BillingAddress.find({ _id: { $in: billingaddressIds } }).select('address1 city stateId countryId email firstName lastName phoneNumber');
        const shippingaddresses = await ShippingAddress.find({ _id: { $in: shippingaddressIds } }).select('address1 city stateId countryId email firstName lastName phoneNumber');


        const multimediaImages = await MultiMediaImage.aggregate([
            { $match: { productId: { $in: productIds }, isDeleted: false } },
            { $sort: { order: 1 } },
            { $group: { _id: "$productId", firstImage: { $first: "$multimediaImage" } } }
        ]);

        // Fetch product attributes and attribute values
        const productAttributeMappings = await ProductAttributeMapping.find({ _id: { $in: productAttributeMappingIds } })
            .populate('productAttributeId', 'productAttributeName')
            .select('productAttributeId');

        const productAttributeValues = await ProductAttributePredefinedValueMapping.find({ _id: { $in: productAttributeValueMappingIds } })
            .select('name');

        // Convert results to object maps for quick lookup
        const customerMap = Object.fromEntries(customers.map(c => [c._id.toString(), c]));
        const productMap = Object.fromEntries(products.map(p => [p._id.toString(), p]));
        const shippingaddressMap = Object.fromEntries(shippingaddresses.map(a => [a._id.toString(), a]));
        const billingaddressMap = Object.fromEntries(billingaddresses.map(a => [a._id.toString(), a]));

        const imageMap = Object.fromEntries(multimediaImages.map(img => [img._id.toString(), img.firstImage]));
        const attributeMap = Object.fromEntries(productAttributeMappings.map(attr => [attr._id.toString(), attr.productAttributeId?.productAttributeName || ""]));
        const attributeValueMap = Object.fromEntries(productAttributeValues.map(attr => [attr._id.toString(), attr.name || ""]));

        // Format final response
        const formattedOrders = orders.map(order => ({
            _id: order._id,
            customerId: order.customerId,
            orderNumber: order.orderNumber,

            // customerName: `${customer.firstName} ${customer.lastName}`, // Adding Customer Name            
            customer: {
                ...customerMap[order.customerId.toString()]?.toObject() || null,
            },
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
            shippingAddress: shippingaddressMap[order.shippingAddressId.toString()] || null,
            billingAddress: billingaddressMap[order.billingAddressId.toString()] || null,
            totalPrice: order.totalPrice,
            orderStatus: order.orderStatus,
            createdAt: order.createdAt,
        }));

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            orders: formattedOrders,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


exports.getOrderDetailsByOrderId = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!orderId) {
            return responseHandler.errorResponse(res, "BadRequest");
        }

        // Fetch order details
        const order = await Order.findOne({ _id: orderId, isDeleted: false }).select('-__v -updatedAt -isDeleted');
        if (!order) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Fetch customer details
        const customer = await Customer.findById(order.customerId).select('firstName lastName email');
        if (!customer) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Extract required IDs
        const { productId, shippingAddressId, billingAddressId, selectedProductAttributes } = order;
        const productAttributeMappingIds = selectedProductAttributes.map(attr => attr.productAttributeMappingId);
        const productAttributeValueMappingIds = selectedProductAttributes.map(attr => attr.productAttributeValueMappingId);

        // Fetch product details
        const product = await Product.findById(productId).select('productName price');

        // Fetch multimedia image
        const multimediaImage = await MultiMediaImage.findOne({ productId, isDeleted: false })
            .sort({ order: 1 })
            .select('multimediaImage');

        // Fetch Shipping Address
        const shippingAddress = await ShippingAddress.findById(shippingAddressId)
            .select('address1 city stateId countryId email firstName lastName phoneNumber faxNumber zipCode address2');

        // Fetch Billing Address
        const billingAddress = await BillingAddress.findById(billingAddressId)
            .select('address1 city stateId countryId email firstName lastName phoneNumber faxNumber zipCode address2');

        // Fetch country and state names
        const countryIds = [];
        const stateIds = [];

        if (shippingAddress) {
            countryIds.push(shippingAddress.countryId);
            stateIds.push(shippingAddress.stateId);
        }

        if (billingAddress) {
            countryIds.push(billingAddress.countryId);
            stateIds.push(billingAddress.stateId);
        }

        const countries = await Country.find({ _id: { $in: countryIds } }).select('countryName');
        const states = await State.find({ _id: { $in: stateIds } }).select('stateName');

        // Create lookup maps
        const countryMap = Object.fromEntries(countries.map(c => [c._id.toString(), c.countryName]));
        const stateMap = Object.fromEntries(states.map(s => [s._id.toString(), s.stateName]));

        // Format address with country and state names
        const formatAddress = (address) => ({
            ...address.toObject(),
            countryName: countryMap[address.countryId?.toString()] || null,
            stateName: stateMap[address.stateId?.toString()] || null,
        });

        // Fetch product attributes
        const productAttributeMappings = await ProductAttributeMapping.find({ _id: { $in: productAttributeMappingIds } })
            .populate('productAttributeId', 'productAttributeName')
            .select('productAttributeId');

        const productAttributeValues = await ProductAttributePredefinedValueMapping.find({ _id: { $in: productAttributeValueMappingIds } })
            .select('name');

        // Convert to maps
        const attributeMap = Object.fromEntries(productAttributeMappings.map(attr => [attr._id.toString(), attr.productAttributeId?.productAttributeName || ""]));
        const attributeValueMap = Object.fromEntries(productAttributeValues.map(attr => [attr._id.toString(), attr.name || ""]));

        // Format response
        const formattedOrder = {
            _id: order._id,
            customerId: order.customerId,
            orderNumber: order.orderNumber,

            customerName: `${customer.firstName} ${customer.lastName}`,
            email: customer.email,
            product: {
                ...product?.toObject(),
                productImage: multimediaImage ? `multimediaImages/${multimediaImage.multimediaImage}` : null,
            },
            selectedProductAttributes: selectedProductAttributes.map(attr => ({
                productAttributeMappingId: attr.productAttributeMappingId,
                productAttributeName: attributeMap[attr.productAttributeMappingId.toString()] || null,
                productAttributeValueMappingId: attr.productAttributeValueMappingId,
                productAttributeMappingValueName: attributeValueMap[attr.productAttributeValueMappingId.toString()] || null,
            })),
            shippingAddress: shippingAddress ? formatAddress(shippingAddress) : null,
            billingAddress: billingAddress ? formatAddress(billingAddress) : null,
            totalPrice: order.totalPrice,
            orderStatus: order.orderStatus,
            createdAt: order.createdAt,
        };

        responseHandler.successResponse(res, "Success", formattedOrder);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};





exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId ,orderStatus} = req.body;


        const order = await Order.updateById(orderId, {orderStatus:orderStatus});
        if (!order) return responseHandler.errorResponse(res, 'NotFound');

        responseHandler.successResponse(res, 'Success', order);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.getBillingAddressById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await BillingAddress.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateBillingAddress = async (req, res) => {
    try {
        const { id, firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }


        const updated = await BillingAddress.updateById(id, { firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};


exports.getShippingAddressById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }

        const result = await ShippingAddress.getById(id);

        responseHandler.successResponse(res, 'GetDataByIdSuccess', result);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};


// Update Language
exports.updateShippingAddress = async (req, res) => {
    try {
        const { id, firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }


        const updated = await ShippingAddress.updateById(id, { firstName, lastName, email, companyName, countryId, stateId, region, city, address1, address2, zipCode, phoneNumber, faxNumber, updatedAt: Date.now() });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound')
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message)
    }
};



exports.generateInvoicesZip = async (req, res) => {
    try {
        const { selectedOrderIds } = req.params; // Orders sent as query param: ?selectedOrderIds=123,456,789
        const orderIdsArray = selectedOrderIds.split(","); // Convert string to array

        if (!orderIdsArray.length) {
            return res.status(400).json({ message: "No order IDs provided" });
        }

        const zipFilePath = path.join(__dirname, `../../uploads/invoices/invoices.zip`);
        const output = fs.createWriteStream(zipFilePath);
        const archive = archiver("zip", { zlib: { level: 9 } });

        output.on("close", () => {
            res.download(zipFilePath, "invoices.zip", (err) => {
                if (err) {
                    console.error("Error sending ZIP file:", err);
                    res.status(500).json({ message: "Error generating ZIP file" });
                }
            });
        });

        archive.on("error", (err) => {
            console.error("Archiver error:", err);
            res.status(500).json({ message: "Error creating ZIP file" });
        });

        archive.pipe(output);

        const browser = await puppeteer.launch();
        
        for (const orderId of orderIdsArray) {
            const order = await Order.findById(orderId)
                .populate("customerId", "firstName lastName email contact")
                .populate({
                    path: "productId",
                    select: "productName manufacturerId price",
                    populate: { path: "manufacturerId", select: "name" },
                })
                .populate("shippingAddressId billingAddressId", "phoneNumber email firstName lastName address1 street city state country zipCode")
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
                console.warn(`Order not found: ${orderId}`);
                continue; // Skip this order
            }

            const productImage = await MultiMediaImage.findOne({ productId: order.productId._id });
            let productAttributesHtml = "";
            order.selectedProductAttributes.forEach(attr => {
                productAttributesHtml += `
                ${attr.productAttributeMappingId.productAttributeId?.productAttributeName || "N/A"} :
                ${attr.productAttributeValueMappingId?.name || "N/A"}
                `;
            });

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

            const page = await browser.newPage();
            await page.setContent(invoiceHtml);
            const pdfPath = path.join(__dirname, `../../uploads/invoices/invoice-${order.orderNumber}.pdf`);
            await page.pdf({ path: pdfPath, format: "A4" });

            archive.append(fs.createReadStream(pdfPath), { name: `invoice-${order.orderNumber}.pdf` });
        }

        await browser.close();
        archive.finalize();

    } catch (error) {
        console.error("Error generating invoices ZIP:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};