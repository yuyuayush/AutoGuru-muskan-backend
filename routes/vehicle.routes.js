const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    addVehicle,
    getUserVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    lookupByRego
} = require('../controllers/vehicle.controller');

// Vehicle lookup by registration (requires authentication)
router.get('/lookup/:state/:rego', protect, lookupByRego);

// All other vehicle routes require authentication
router.use(protect);

router.post('/', addVehicle);
router.get('/', getUserVehicles);
router.get('/:id', getVehicleById);
router.put('/:id', updateVehicle);
router.delete('/:id', deleteVehicle);

module.exports = router;
