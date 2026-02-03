const express = require('express');
const router = express.Router();
const {
    getTransactions,
    getTransactionById,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    getCategoryAnalytics
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected (require authentication)
router.use(protect);

// Transaction CRUD routes
router.route('/')
    .get(getTransactions)
    .post(createTransaction);

router.route('/:id')
    .get(getTransactionById)
    .put(updateTransaction)
    .delete(deleteTransaction);

// Analytics routes
router.get('/analytics/categories', getCategoryAnalytics);

module.exports = router;