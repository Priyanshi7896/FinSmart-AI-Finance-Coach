const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please provide a goal name'],
        trim: true
    },
    description: {
        type: String
    },
    targetAmount: {
        type: Number,
        required: [true, 'Please provide target amount'],
        min: [1, 'Target amount must be at least 1']
    },
    currentAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    deadline: {
        type: Date,
        required: [true, 'Please provide a deadline']
    },
    category: {
        type: String,
        enum: [
            'Travel',
            'Electronics',
            'Education',
            'Emergency Fund',
            'Home',
            'Vehicle',
            'Investment',
            'Other'
        ],
        default: 'Other'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'abandoned'],
        default: 'active'
    },
    contributions: [{
        amount: Number,
        date: { type: Date, default: Date.now },
        source: String,
        notes: String
    }],
    reminders: {
        type: Boolean,
        default: true
    },
    color: {
        type: String,
        default: '#3B82F6'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Calculate progress percentage
GoalSchema.virtual('progressPercentage').get(function() {
    return (this.currentAmount / this.targetAmount * 100).toFixed(1);
});

// Check if goal is completed
GoalSchema.virtual('isCompleted').get(function() {
    return this.currentAmount >= this.targetAmount;
});

// Calculate days left
GoalSchema.virtual('daysLeft').get(function() {
    const today = new Date();
    const deadline = new Date(this.deadline);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
});

// Format target amount
GoalSchema.virtual('formattedTargetAmount').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(this.targetAmount);
});

// Format current amount
GoalSchema.virtual('formattedCurrentAmount').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(this.currentAmount);
});

module.exports = mongoose.model('Goal', GoalSchema);