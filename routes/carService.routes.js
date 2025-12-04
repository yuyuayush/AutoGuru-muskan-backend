const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/checkRole');
const {
    getAllServices,
    getServiceBySlug,
    createService,
    updateService,
    deleteService,
    getServiceById
} = require('../controllers/carService.controller');

/**
 * Car Services Routes
 * Base path: /api/car-services
 */

// Public routes
router.get('/', getAllServices);
router.get('/:slug', getServiceBySlug);

// Protected routes (Admin only)
router.post('/', protect, requireAdmin, createService);
router.put('/:id', protect, requireAdmin, updateService);
router.delete('/:id', protect, requireAdmin, deleteService);
router.get('/id/:id', protect, requireAdmin, getServiceById);

module.exports = router;
