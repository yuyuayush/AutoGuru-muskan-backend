const Vehicle = require('../models/Vehicle');
const { successResponse, errorResponse } = require('../utils/response');

// Add a new vehicle
exports.addVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.create({
            userId: req.user.id,
            ...req.body
        });

        return successResponse(res, vehicle, 'Vehicle added successfully', 201);
    } catch (error) {
        // Handle duplicate registration error
        if (error.code === 11000) {
            return errorResponse(res, 'Vehicle with this registration already exists for your account', 400);
        }
        next(error);
    }
};

// Get all vehicles for logged-in user
exports.getUserVehicles = async (req, res, next) => {
    try {
        const vehicles = await Vehicle.find({ userId: req.user.id })
            .sort({ createdAt: -1 });

        return successResponse(res, vehicles, 'Vehicles retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// Get vehicle by ID
exports.getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return errorResponse(res, 'Vehicle not found', 404);
        }

        if (vehicle.userId.toString() !== req.user.id) {
            return errorResponse(res, 'Not authorized to view this vehicle', 403);
        }

        return successResponse(res, vehicle, 'Vehicle details retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// Update vehicle
exports.updateVehicle = async (req, res, next) => {
    try {
        let vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return errorResponse(res, 'Vehicle not found', 404);
        }

        if (vehicle.userId.toString() !== req.user.id) {
            return errorResponse(res, 'Not authorized to update this vehicle', 403);
        }

        vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        return successResponse(res, vehicle, 'Vehicle updated successfully');
    } catch (error) {
        next(error);
    }
};

// Delete vehicle
exports.deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return errorResponse(res, 'Vehicle not found', 404);
        }

        if (vehicle.userId.toString() !== req.user.id) {
            return errorResponse(res, 'Not authorized to delete this vehicle', 403);
        }

        await vehicle.deleteOne();

        return successResponse(res, null, 'Vehicle deleted successfully');
    } catch (error) {
        next(error);
    }
};

// Lookup vehicle by registration number
// Dynamic implementation that generates data based on registration input
// Structured for easy integration with real vehicle registration APIs
exports.lookupByRego = async (req, res, next) => {
    try {
        const { state, rego } = req.params;

        if (!state || !rego) {
            return errorResponse(res, 'State and registration number are required', 400);
        }

        // Check if we should use a real API (configure in .env)
        const useRealAPI = process.env.VEHICLE_LOOKUP_API_ENABLED === 'true';

        if (useRealAPI) {
            // TODO: Integrate with real vehicle registration API
            // Examples: NEVDIS (Australia), DVLA (UK), DMV APIs (US)
            // const apiKey = process.env.VEHICLE_LOOKUP_API_KEY;
            // const apiUrl = process.env.VEHICLE_LOOKUP_API_URL;
            // const response = await fetch(`${apiUrl}?state=${state}&rego=${rego}&key=${apiKey}`);
            // const data = await response.json();
            // return successResponse(res, data, 'Vehicle details retrieved');

            return errorResponse(res, 'Real vehicle lookup API not yet configured. Please set VEHICLE_LOOKUP_API_KEY and VEHICLE_LOOKUP_API_URL in .env', 501);
        }

        // Dynamic mock data generator based on registration input
        const vehicleData = generateVehicleData(state, rego);

        // Add a small delay to simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));

        return successResponse(res, vehicleData, 'Vehicle details retrieved (generated data)');
    } catch (error) {
        next(error);
    }
};

// Helper function to generate dynamic vehicle data based on registration
function generateVehicleData(state, rego) {
    // Dynamic vehicle database - can be expanded or loaded from external file
    const vehicleMakes = ['Holden', 'Toyota', 'Ford', 'Mazda', 'Honda', 'Nissan', 'Hyundai', 'BMW', 'Mercedes-Benz', 'Volkswagen'];
    const vehicleModels = {
        'Holden': ['Commodore', 'Astra', 'Barina', 'Captiva', 'Colorado'],
        'Toyota': ['Camry', 'Corolla', 'RAV4', 'Hilux', 'Landcruiser'],
        'Ford': ['Ranger', 'Focus', 'Mustang', 'Everest', 'Escape'],
        'Mazda': ['CX-5', 'Mazda3', 'CX-9', 'MX-5', 'Mazda6'],
        'Honda': ['Civic', 'Accord', 'CR-V', 'Jazz', 'HR-V'],
        'Nissan': ['Navara', 'X-Trail', 'Qashqai', 'Patrol', 'Altima'],
        'Hyundai': ['i30', 'Tucson', 'Santa Fe', 'Kona', 'Elantra'],
        'BMW': ['3 Series', '5 Series', 'X3', 'X5', 'M3'],
        'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC', 'GLE', 'A-Class'],
        'Volkswagen': ['Golf', 'Tiguan', 'Passat', 'Polo', 'Amarok']
    };
    const fuelTypes = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'LPG'];
    const transmissions = ['Automatic', 'Manual', 'CVT', 'Dual Clutch'];
    const colors = ['White', 'Black', 'Silver', 'Grey', 'Blue', 'Red', 'Green', 'Brown'];

    // Use registration to seed random generation (makes it deterministic for same rego)
    const seed = rego.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const seededRandom = (min, max) => {
        const x = Math.sin(seed * 9999) * 10000;
        const random = x - Math.floor(x);
        return Math.floor(random * (max - min + 1)) + min;
    };

    // Generate consistent data based on registration
    const makeIndex = seededRandom(0, vehicleMakes.length - 1);
    const make = vehicleMakes[makeIndex];
    const models = vehicleModels[make];
    const model = models[seededRandom(0, models.length - 1)];
    const year = seededRandom(2015, 2024);
    const fuelType = fuelTypes[seededRandom(0, fuelTypes.length - 1)];
    const transmission = transmissions[seededRandom(0, transmissions.length - 1)];
    const color = colors[seededRandom(0, colors.length - 1)];
    const engineSize = (seededRandom(12, 40) / 10).toFixed(1); // 1.2L to 4.0L

    // Generate variant based on model
    const variants = ['Base', 'Sport', 'Luxury', 'Premium', 'Limited'];
    const variant = variants[seededRandom(0, variants.length - 1)];

    // Generate VIN (more realistic)
    const vinPrefix = make.substring(0, 3).toUpperCase();
    const vinSuffix = rego.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const vin = vinPrefix + vinSuffix.padEnd(14, 'X').substring(0, 14);

    return {
        id: `lookup-${state.toLowerCase()}-${rego.toLowerCase()}`,
        registration: rego.toUpperCase(),
        state: state.toUpperCase(),
        make,
        model,
        year,
        variant,
        details: `${year} ${fuelType} ${transmission} ${engineSize}L ${variant}`,
        engineSize: `${engineSize}L`,
        fuelType,
        transmission,
        color,
        vin,
        bodyType: getBodyType(model),
        doors: getDoorCount(model),
        seats: getSeatCount(model),
        // Additional dynamic metadata
        isGenerated: true,
        note: 'This data is dynamically generated based on registration input. For production, integrate with a real vehicle registration API.'
    };
}

// Helper to determine body type from model name
function getBodyType(model) {
    const suvKeywords = ['SUV', 'CX', 'RAV', 'X-Trail', 'Tucson', 'Santa Fe', 'X3', 'X5', 'GLC', 'GLE', 'Tiguan'];
    const sedanKeywords = ['Camry', 'Accord', 'Civic', 'Series', 'Class', 'Passat', 'Altima', 'Mazda6', 'Commodore'];
    const truckKeywords = ['Hilux', 'Ranger', 'Navara', 'Colorado', 'Amarok'];

    if (suvKeywords.some(keyword => model.includes(keyword))) return 'SUV';
    if (truckKeywords.some(keyword => model.includes(keyword))) return 'Truck';
    if (sedanKeywords.some(keyword => model.includes(keyword))) return 'Sedan';
    return 'Hatchback';
}

// Helper to determine door count
function getDoorCount(model) {
    const bodyType = getBodyType(model);
    if (bodyType === 'Truck') return 4;
    if (bodyType === 'SUV') return 5;
    return 4;
}

// Helper to determine seat count
function getSeatCount(model) {
    if (model.includes('Santa Fe') || model.includes('Landcruiser') || model.includes('CX-9')) return 7;
    if (model.includes('MX-5')) return 2;
    return 5;
}
