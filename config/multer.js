const multer = require('multer');
const path = require('path');

// Define storage location and filename
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === 'profileImage') {
            cb(null, 'uploads/profileImages');
        }
        else if (file.fieldname === 'storeLogo') {
            cb(null, 'uploads/storeLogo');
        }
        else if (file.fieldname === 'pdfLogo') {
            cb(null, 'uploads/pdfLogo');
        }
        else if (file.fieldname === 'manufacturerImage') {
            cb(null, 'uploads/manufacturerImages');
        }
        else if (file.fieldname === 'categoryImage') {
            cb(null, 'uploads/categoryImages');
        }
        else if (file.fieldname === 'multimediaImage') {
            cb(null, 'uploads/multimediaImages');
        }
        else if (file.fieldname === 'faviconIcon') {
            cb(null, 'uploads/faviconIcon');
        }
        else if (file.fieldname === 'sliderImage') {
            cb(null, 'uploads/sliderImages');
        }
        else if (file.fieldname === 'backgroundImage') {
            cb(null, 'uploads/backgroundImages');
        }
        else if (file.fieldname === 'orderNotesImage') {
            cb(null, 'uploads/orderNotesImages');
        }
        else if (file.fieldname === 'footerLogo') {
            cb(null, 'uploads/footerLogo');
        }        
        else{
            cb(null, 'uploads/'); // Set the directory where files will be uploaded
        }
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname); // Store the original file name without adding timestamp
    }
});

// Set up multer instance
const upload = multer({
    storage: storage,
    limits: { fileSize: 15 * 1024 * 1024 }, // Set file size limit (15 MB in this case)
    // limits: { fileSize: Infinity }, // No file size limit
    fileFilter: function (req, file, cb) {
        // Remove file type restrictions (allow any file)
        cb(null, true); // Accept all files
    }
});

module.exports = upload;
