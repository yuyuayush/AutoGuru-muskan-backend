const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'supplier'],
        default: 'user'
    },
    phone: {
        type: String,
        trim: true
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    otp: String,
    otpExpire: Date,
    otpPurpose: {
        type: String,
        enum: ['signup', 'login', 'email-verification', 'password-reset', 'two-factor']
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

/**
 * Cascade Delete Middleware
 * Handles cleanup of related records when a User is deleted
 */

// Pre-remove hook for document.remove()
userSchema.pre('remove', async function (next) {
    try {
        const userId = this._id;

        // Delete related Mechanic profile
        await mongoose.model('Mechanic').deleteMany({ userId });

        // Nullify userId in Bookings (preserve booking history)
        await mongoose.model('Booking').updateMany(
            { userId },
            { $set: { userId: null } }
        );

        // Nullify userId in Quotes
        await mongoose.model('Quote').updateMany(
            { userId },
            { $set: { userId: null } }
        );

        // Delete user's Reviews
        await mongoose.model('Review').deleteMany({ userId });

        // Delete user's Vehicles
        await mongoose.model('Vehicle').deleteMany({ userId });

        // Delete user's Notifications
        await mongoose.model('Notification').deleteMany({ userId });

        console.log(`Cascade delete completed for user: ${this.email}`);
        next();
    } catch (error) {
        console.error('Error in cascade delete:', error);
        next(error);
    }
});

// Pre-deleteOne hook for Model.deleteOne()
userSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
    try {
        const userId = this._id;

        // Delete related Mechanic profile
        await mongoose.model('Mechanic').deleteMany({ userId });

        // Nullify userId in Bookings (preserve booking history)
        await mongoose.model('Booking').updateMany(
            { userId },
            { $set: { userId: null } }
        );

        // Nullify userId in Quotes
        await mongoose.model('Quote').updateMany(
            { userId },
            { $set: { userId: null } }
        );

        // Delete user's Reviews
        await mongoose.model('Review').deleteMany({ userId });

        // Delete user's Vehicles
        await mongoose.model('Vehicle').deleteMany({ userId });

        // Delete user's Notifications
        await mongoose.model('Notification').deleteMany({ userId });

        console.log(`Cascade delete completed for user: ${this.email}`);
        next();
    } catch (error) {
        console.error('Error in cascade delete:', error);
        next(error);
    }
});

// Pre-findOneAndDelete hook for Model.findByIdAndDelete() and Model.findOneAndDelete()
userSchema.pre('findOneAndDelete', async function (next) {
    try {
        const doc = await this.model.findOne(this.getFilter());

        if (doc) {
            const userId = doc._id;

            // Delete related Mechanic profile
            await mongoose.model('Mechanic').deleteMany({ userId });

            // Nullify userId in Bookings (preserve booking history)
            await mongoose.model('Booking').updateMany(
                { userId },
                { $set: { userId: null } }
            );

            // Nullify userId in Quotes
            await mongoose.model('Quote').updateMany(
                { userId },
                { $set: { userId: null } }
            );

            // Delete user's Reviews
            await mongoose.model('Review').deleteMany({ userId });

            // Delete user's Vehicles
            await mongoose.model('Vehicle').deleteMany({ userId });

            // Delete user's Notifications
            await mongoose.model('Notification').deleteMany({ userId });

            console.log(`Cascade delete completed for user: ${doc.email}`);
        }

        next();
    } catch (error) {
        console.error('Error in cascade delete:', error);
        next(error);
    }
});

const User = mongoose.model('User', userSchema);

module.exports = User;
