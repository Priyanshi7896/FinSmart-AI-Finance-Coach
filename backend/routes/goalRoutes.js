const express = require('express');
const router = express.Router();
const {
    getGoals,
    getGoalById,
    createGoal,
    updateGoal,
    deleteGoal,
    addContribution,
    getGoalsSummary
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected (require authentication)
router.use(protect);

// Goal CRUD routes
router.route('/')
    .get(getGoals)
    .post(createGoal);

router.route('/:id')
    .get(getGoalById)
    .put(updateGoal)
    .delete(deleteGoal);

// Contribution route
router.post('/:id/contribute', addContribution);

// Summary route
router.get('/summary', getGoalsSummary);

module.exports = router;