const Slider = require("../../models/SliderMaster");
const responseHandler = require("../../utils/responseHandler");

// Create Slider
exports.addSlider = async (req, res) => {
    try {
        const {
            description,
            title,
            buttonTitle,
            url,
            startDate,
            endDate,
            order
        } = req.body;

        const sliderImage = req.files['sliderImage'] ? req.files['sliderImage'][0].originalname : null;
        const backgroundImage = req.files['backgroundImage'] ? req.files['backgroundImage'][0].originalname : null;
        

        // Create a new slider document
        const newSlider = await Slider.createNew({
            sliderImage,
            backgroundImage,
            description,
            title,
            buttonTitle,
            url,
            startDate,
            endDate,
            order,
            createdBy: req.user.id
        });

        responseHandler.successResponse(res, 'AddSuccess', newSlider);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};

exports.getAllSlider = async (req, res) => {
    try {
        const { page = 1, limit } = req.query;

        const query = {};

        const skip = (page - 1) * limit;

        const totalRecords = await Slider.countDocuments(query);

        const sliders = await Slider.getAll({
            limit: Number(limit),
            skip,
            sort: { order: 1 },
            query,
        });

        const sliderWithImages = sliders.map((slider) => ({
            ...slider.toObject(),
            sliderImage: slider.sliderImage
                ? `sliderImages/${slider.sliderImage}`
                : null,
            backgroundImage: slider.backgroundImage
                ? `backgroundImages/${slider.backgroundImage}`
                : null,
        }));

        responseHandler.successResponse(res, "GetAllDataSuccess", {
            sliders: sliderWithImages,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / limit),
        });
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};



exports.getSliderById = async (req, res) => {
    try {
        const { id } = req.params;
        const slider = await Slider.getById(id);

        const sliderWithFullPath = {
            ...slider.toObject(),
            sliderImage: slider.sliderImage
                ? `sliderImages/${slider.sliderImage}`
                : null,
            backgroundImage: slider.backgroundImage
                ? `backgroundImages/${slider.backgroundImage}`
                : null,
        };

        responseHandler.successResponse(res, 'GetDataByIdSuccess', sliderWithFullPath);
    } catch (error) {
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};

exports.updateSlider = async (req, res) => {
    try {
        const { id } = req.body;
        const updates = req.body;

        const slider = await Slider.getById(id);
        if (!slider) {
            return responseHandler.errorResponse(res, "NotFound");
        }

        // Determine updated images
        let updatedSliderImage = null;
        if (updates.sliderImage && updates.sliderImage !== "null" && updates.sliderImage !== "") {
            updatedSliderImage = slider.sliderImage;
        } else if (req.files && req.files['sliderImage'] && req.files['sliderImage'][0]) {
            updatedSliderImage = req.files['sliderImage'][0].originalname;
        } else {
            updatedSliderImage = null;
        }

        let updatedBackgroundImage = null;
        if (updates.backgroundImage && updates.backgroundImage !== "null" && updates.backgroundImage !== "") {
            updatedBackgroundImage = slider.backgroundImage; // Fixed incorrect assignment
        } else if (req.files && req.files['backgroundImage'] && req.files['backgroundImage'][0]) {
            updatedBackgroundImage = req.files['backgroundImage'][0].originalname;
        } else {
            updatedBackgroundImage = null;
        }

        const updated = await Slider.updateById(id, { 
            ...updates, 
            sliderImage: updatedSliderImage, 
            backgroundImage: updatedBackgroundImage, 
            updatedBy: req.user.id, 
            updatedAt: Date.now() 
        });

        if (!updated) {
            return responseHandler.errorResponse(res, 'NotFound');
        }

        responseHandler.successResponse(res, 'UpdateSuccess', updated);
    } catch (error) {
        return responseHandler.errorResponse(res, 'InternalServerError', error.message);
    }
};


exports.SliderActiveDeActive = async (req, res) => {
    try {
        const { id, isDeleted } = req.body;
        if (!id) {
            return responseHandler.errorResponse(res, 'InvalidRequest')
        }
        const updated = await Slider.ActiveDeActive(id, isDeleted);
        responseHandler.successResponse(res, 'ActiveDeactiveSuccess');
    } catch (error) {
        // Handle any errors
        responseHandler.errorResponse(res, "InternalServerError", error.message);
    }
};