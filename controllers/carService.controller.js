const CarService = require('../models/CarService');
const { successResponse, errorResponse } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Get all car services
 * @route GET /api/car-services
 * @access Public
 */
exports.getAllServices = async (req, res, next) => {
    try {
        const { category, isPopular, isFeatured, tags, search, page = 1, limit = 10 } = req.query;

        // Build filter object
        const filter = { isActive: true };

        if (category) filter.category = category;
        if (isPopular !== undefined) filter.isPopular = isPopular === 'true';
        if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
        if (tags) filter.tags = { $in: tags.split(',') };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const services = await CarService.find(filter)
            .sort({ displayOrder: 1, popularityScore: -1, createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await CarService.countDocuments(filter);

        return successResponse(res, {
            services,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                limit: parseInt(limit)
            }
        }, 'Services retrieved successfully');
    } catch (error) {
        logger.error('Get all services error:', error);
        next(error);
    }
};

/**
 * Get service by slug
 * @route GET /api/car-services/:slug
 * @access Public
 */
exports.getServiceBySlug = async (req, res, next) => {
    try {
        const service = await CarService.findOne({
            slug: req.params.slug,
            isActive: true
        });

        if (!service) {
            return errorResponse(res, 'Service not found', 404);
        }

        // Increment popularity score on view (optional analytics)
        service.popularityScore += 0.1;
        await service.save();

        return successResponse(res, service, 'Service details retrieved successfully');
    } catch (error) {
        logger.error('Get service by slug error:', error);
        next(error);
    }
};

/**
 * Create new service
 * @route POST /api/car-services
 * @access Private/Admin
 */
exports.createService = async (req, res, next) => {
    try {
        const service = await CarService.create(req.body);

        logger.success(`New car service created: ${service.name}`);

        return successResponse(res, service, 'Service created successfully', 201);
    } catch (error) {
        if (error.code === 11000) {
            return errorResponse(res, 'Service with this slug already exists', 400);
        }
        logger.error('Create service error:', error);
        next(error);
    }
};

/**
 * Update service
 * @route PUT /api/car-services/:id
 * @access Private/Admin
 */
exports.updateService = async (req, res, next) => {
    try {
        const service = await CarService.findById(req.params.id);

        if (!service) {
            return errorResponse(res, 'Service not found', 404);
        }

        const updatedService = await CarService.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        logger.success(`Car service updated: ${updatedService.name}`);

        return successResponse(res, updatedService, 'Service updated successfully');
    } catch (error) {
        logger.error('Update service error:', error);
        next(error);
    }
};

/**
 * Delete service (soft delete - sets isActive to false)
 * @route DELETE /api/car-services/:id
 * @access Private/Admin
 */
exports.deleteService = async (req, res, next) => {
    try {
        const service = await CarService.findById(req.params.id);

        if (!service) {
            return errorResponse(res, 'Service not found', 404);
        }

        // Soft delete - just set isActive to false
        service.isActive = false;
        await service.save();

        logger.success(`Car service deleted (soft): ${service.name}`);

        return successResponse(res, null, 'Service deleted successfully');
    } catch (error) {
        logger.error('Delete service error:', error);
        next(error);
    }
};

/**
 * Get service by ID (for admin purposes)
 * @route GET /api/car-services/id/:id
 * @access Private/Admin
 */
exports.getServiceById = async (req, res, next) => {
    try {
        const service = await CarService.findById(req.params.id);

        if (!service) {
            return errorResponse(res, 'Service not found', 404);
        }

        return successResponse(res, service, 'Service retrieved successfully');
    } catch (error) {
        logger.error('Get service by ID error:', error);
        next(error);
    }
};
