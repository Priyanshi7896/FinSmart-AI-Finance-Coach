const Transaction = require('../models/Transaction');

/**
 * @desc    Get all transactions for user
 * @route   GET /api/transactions
 * @access  Private
 */
const getTransactions = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            category, 
            type, 
            startDate, 
            endDate,
            search 
        } = req.query;
        
        // Build query
        const query = { userId: req.user._id };
        
        // Filter by category
        if (category) {
            query.category = category;
        }
        
        // Filter by transaction type
        if (type) {
            query.transactionType = type;
        }
        
        // Filter by date range
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }
        
        // Search in merchant name
        if (search) {
            query.merchant = { $regex: search, $options: 'i' };
        }
        
        // Calculate pagination
        const skip = (page - 1) * limit;
        
        // Get transactions with pagination
        const transactions = await Transaction.find(query)
            .sort({ date: -1 })
            .skip(skip)
            .limit(parseInt(limit));
        
        // Get total count for pagination info
        const total = await Transaction.countDocuments(query);
        
        // Calculate summary
        const summary = await Transaction.aggregate([
            { $match: { userId: req.user._id } },
            {
                $group: {
                    _id: null,
                    totalIncome: {
                        $sum: {
                            $cond: [{ $eq: ['$transactionType', 'credit'] }, '$amount', 0]
                        }
                    },
                    totalExpense: {
                        $sum: {
                            $cond: [{ $eq: ['$transactionType', 'debit'] }, '$amount', 0]
                        }
                    },
                    balance: {
                        $sum: {
                            $cond: [
                                { $eq: ['$transactionType', 'credit'] },
                                '$amount',
                                { $multiply: ['$amount', -1] }
                            ]
                        }
                    }
                }
            }
        ]);
        
        res.status(200).json({
            success: true,
            count: transactions.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            summary: summary[0] || { totalIncome: 0, totalExpense: 0, balance: 0 },
            transactions
        });
        
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching transactions'
        });
    }
};

/**
 * @desc    Get transaction by ID
 * @route   GET /api/transactions/:id
 * @access  Private
 */
const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }
        
        res.status(200).json({
            success: true,
            transaction
        });
        
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching transaction'
        });
    }
};

/**
 * @desc    Create new transaction
 * @route   POST /api/transactions
 * @access  Private
 */
const createTransaction = async (req, res) => {
    try {
        const { amount, merchant, category, transactionType, date, notes } = req.body;
        
        const transaction = await Transaction.create({
            userId: req.user._id,
            amount,
            merchant,
            category,
            transactionType,
            date: date || new Date(),
            notes,
            source: 'manual'
        });
        
        res.status(201).json({
            success: true,
            message: 'Transaction created successfully',
            transaction
        });
        
    } catch (error) {
        console.error('Create transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating transaction'
        });
    }
};

/**
 * @desc    Update transaction
 * @route   PUT /api/transactions/:id
 * @access  Private
 */
const updateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user._id
            },
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Transaction updated successfully',
            transaction
        });
        
    } catch (error) {
        console.error('Update transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating transaction'
        });
    }
};

/**
 * @desc    Delete transaction
 * @route   DELETE /api/transactions/:id
 * @access  Private
 */
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Transaction deleted successfully'
        });
        
    } catch (error) {
        console.error('Delete transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting transaction'
        });
    }
};

/**
 * @desc    Get spending by category
 * @route   GET /api/transactions/analytics/categories
 * @access  Private
 */
const getCategoryAnalytics = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const matchStage = {
            userId: req.user._id,
            transactionType: 'debit'
        };
        
        if (startDate || endDate) {
            matchStage.date = {};
            if (startDate) matchStage.date.$gte = new Date(startDate);
            if (endDate) matchStage.date.$lte = new Date(endDate);
        }
        
        const analytics = await Transaction.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$category',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { totalAmount: -1 } }
        ]);
        
        res.status(200).json({
            success: true,
            analytics
        });
        
    } catch (error) {
        console.error('Category analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching category analytics'
        });
    }
};

module.exports = {
    getTransactions,
    getTransactionById,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    getCategoryAnalytics
};