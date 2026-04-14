const mongoose = require('mongoose');
const responseMessages = require("../utils/responseMessages");
const Config = require('../config/config')


const GeneralSettingSchema = new mongoose.Schema({
    //******* Common ********//
    storeName: {
        type: String,allowNullEmpty: false
    },
    storeLogo: {
        type: String,
        allowNullEmpty: true
    },
    footerLogo: {
        type: String,
        allowNullEmpty: true
    },
    contact: {
        type: Number,
        allowNullEmpty: true
    },
    address: {
        type: String,
        allowNullEmpty: true
    },
    email: {
        type: String,
        allowNullEmpty: true
    },
    description: {
        type: String,
        allowNullEmpty: true
    },
    // displayEuCookieLawWarning: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // storeClosed: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // contactUsSubjectField: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // contactUsUseSystemEmail: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // popupWindowForTermsService: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    
    //******* Social Media ********//
    facebookUrl: {
        type: String,allowNullEmpty: true
    },
    twitterUrl: {
        type: String,allowNullEmpty: true
    },
    youtubeUrl: {
        type: String,allowNullEmpty: true
    },
    instagramUrl: {
        type: String,allowNullEmpty: true
    },

    //******* Favicon Icon ********//

    faviconIcon: {
        type: String,allowNullEmpty: true
    },

    //******* SEO ********//
    // pageTitleSeoAdjusment: {
    //     type: String,allowNullEmpty: true
    // },
    // pageTitleSeparator: {
    //     type: String,allowNullEmpty: true
    // },
    // generateProductMetaDescription: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // wwwPrefixRequirement: {
    //     type: String,allowNullEmpty: true
    // },
    // convertNonWesternChars: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // enableCanonicalUrls: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // twitterMetaTags: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // opemGraphMetaTags: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // microdataTags: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // customHeadTag: {
    //     type: String,allowNullEmpty: true
    // },

    //******* Pdf ********//
    // pdfLogo: {
    //     type: String,allowNullEmpty: true
    // },
    // invoiceFooterTextLeftColumn: {
    //     type: String,allowNullEmpty: true
    // },
    // invoiceFooterTextRightColumn: {
    //     type: String,allowNullEmpty: true
    // },
    // useLetterPageSize: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },
    // disablePdfInvoicesForPendingOrders: {
    //     type: Boolean,
    //     default: false,allowNullEmpty: true
    // },

    //******* TimeStamp ********//
    // status: {
    //     type: Number,
    //     default: 1,
    //     enum: [1, 2], // Valid enum values
    //   },
    // isDeleted: { 
    //     type: Boolean, 
    //     default: false 
    // },
    createdAt: {
        type: Date,
        default: Date.now,allowNullEmpty: true
    },
    updatedAt: {
        type: Date,allowNullEmpty: true
    }
});

// Fetch all settings
GeneralSettingSchema.methods.TOJSON = function () {
    const obj = this.toObject();
    const basePath = Config.Upload_Path; // Base path for files

    // Add full paths to file-related fields
    if (obj.storeLogo) obj.storeLogo = `storeLogo/${obj.storeLogo}`;
    if (obj.pdfLogo) obj.pdfLogo = `pdfLogo/${obj.pdfLogo}`;
    if (obj.faviconIcon) obj.faviconIcon = `faviconIcon/${obj.faviconIcon}`;
    if (obj.footerLogo) obj.footerLogo = `footerLogo/${obj.footerLogo}`;

    return obj;
};

// Fetch single general setting
GeneralSettingSchema.statics.getSingleGeneralSetting = async function (query) {
    try {
        const setting = await this.findOne(query);
        if (!setting) {
            throw new Error(responseMessages.GeneralSettingNotFound.message);
        }
        return setting;
    } catch (err) {
        throw new Error(err.message);
    }
};

// Create or update general setting
GeneralSettingSchema.statics.createOrUpdateGeneralSetting = async function (data) {
    try {
        let setting = await this.findOne();
        if (setting) {
            Object.assign(setting, data);
            return await setting.save();
        } else {
            const newSetting = new this(data);
            return await newSetting.save();
        }
    } catch (err) {
        throw new Error(err.message);
    }
};

module.exports = mongoose.model("GenaralSetting", GeneralSettingSchema, "genaralSetting");