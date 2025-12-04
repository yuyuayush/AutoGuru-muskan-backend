const mongoose = require('mongoose');

const carServiceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Service name is required'],
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Service description is required'],
        trim: true
    },
    shortDescription: {
        type: String,
        trim: true,
        maxlength: 200
    },
    category: {
        type: String,
        required: true,
        enum: ['Maintenance', 'Repair', 'Inspection', 'Detailing', 'Diagnostic', 'Emergency', 'Other'],
        default: 'Maintenance'
    },
    pricing: {
        basePrice: {
            type: Number,
            required: true,
            min: 0
        },
        currency: {
            type: String,
            default: 'AUD'
        },
        priceRange: {
            min: Number,
            max: Number
        },
        // Dynamic pricing based on vehicle type
        vehicleTypePricing: [{
            vehicleType: {
                type: String,
                enum: ['Sedan', 'SUV', 'Truck', 'Van', 'Sports', 'Electric', 'Hybrid']
            },
            price: Number
        }]
    },
    duration: {
        estimated: {
            type: Number, // in minutes
            required: true
        },
        min: Number,
        max: Number
    },
    availability: {
        isAvailable: {
            type: Boolean,
            default: true
        },
        locations: [{
            type: String
        }],
        workingHours: {
            start: String, // e.g., "09:00"
            end: String    // e.g., "17:00"
        },
        daysAvailable: [{
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        }]
    },
    features: [{
        type: String,
        trim: true
    }],
    whatIncluded: [{
        type: String,
        trim: true
    }],
    whatNotIncluded: [{
        type: String,
        trim: true
    }],
    images: [{
        url: String,
        alt: String,
        isPrimary: {
            type: Boolean,
            default: false
        }
    }],
    icon: {
        type: String, // URL or icon name
        trim: true
    },
    popularityScore: {
        type: Number,
        default: 0,
        min: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    faqs: [{
        question: String,
        answer: String
    }],
    requiredTools: [{
        type: String
    }],
    requiredSkillLevel: {
        type: String,
        enum: ['Basic', 'Intermediate', 'Advanced', 'Expert'],
        default: 'Intermediate'
    },
    warranty: {
        duration: Number, // in days
        description: String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isPopular: {
        type: Boolean,
        default: false
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    displayOrder: {
        type: Number,
        default: 0
    },
    metadata: {
        seoTitle: String,
        seoDescription: String,
        keywords: [String]
    }
}, {
    timestamps: true
});

// Indexes for better query performance
// Note: slug index is automatic due to unique: true
carServiceSchema.index({ category: 1, isActive: 1 });
carServiceSchema.index({ isPopular: -1, popularityScore: -1 });
carServiceSchema.index({ tags: 1 });

// Pre-save middleware to generate slug if not provided
carServiceSchema.pre('save', function (next) {
    if (!this.slug && this.name) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    next();
});

const CarService = mongoose.model('CarService', carServiceSchema);

module.exports = CarService;
