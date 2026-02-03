const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    merchant: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: [
            'Food & Dining',
            'Shopping',
            'Transportation',
            'Entertainment',
            'Bills & Utilities',
            'Healthcare',
            'Education',
            'Transfer',
            'Income',
            'Other'
        ],
        default: 'Other'
    },
    transactionType: {
        type: String,
        enum: ['debit', 'credit'],
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    source: {
        type: String,
        enum: ['sms', 'manual', 'bank_api'],
        default: 'manual'
    },
    rawMessage: {
        type: String
    },
    isRecurring: {
        type: Boolean,
        default: false
    },
    tags: [{
        type: String
    }],
    notes: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for faster queries
TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ userId: 1, category: 1 });
TransactionSchema.index({ userId: 1, merchant: 1 });

// Virtual for formatted date
TransactionSchema.virtual('formattedDate').get(function() {
    return this.date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
});

// Virtual for formatted amount
TransactionSchema.virtual('formattedAmount').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(this.amount);
});

module.exports = mongoose.model('Transaction', TransactionSchema);