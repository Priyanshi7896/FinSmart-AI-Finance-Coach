const Goal = require('../models/Goal');

/**
 * @desc    Get all goals for user
 * @route   GET /api/goals
 * @access  Private
 */
const getGoals = async (req, res) => {
    try {
        const { status, priority, category } = req.query;
        
        // Build query
        const query = { userId: req.user._id };
        
        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (category) query.category = category;
        
        const goals = await Goal.find(query).sort({ deadline: 1 });
        
        res.status(200).json({
            success: true,
            count: goals.length,
            goals
        });
        
    } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching goals'
        });
    }
};

/**
 * @desc    Get goal by ID
 * @route   GET /api/goals/:id
 * @access  Private
 */
const getGoalById = async (req, res) => {
    try {
        const goal = await Goal.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }
        
        res.status(200).json({
            success: true,
            goal
        });
        
    } catch (error) {
        console.error('Get goal error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching goal'
        });
    }
};

/**
 * @desc    Create new goal
 * @route   POST /api/goals
 * @access  Private
 */
const createGoal = async (req, res) => {
    try {
        const { name, description, targetAmount, deadline, category, priority, color } = req.body;
        
        const goal = await Goal.create({
            userId: req.user._id,
            name,
            description,
            targetAmount,
            deadline,
            category: category || 'Other',
            priority: priority || 'medium',
            color: color || '#3B82F6'
        });
        
        res.status(201).json({
            success: true,
            message: 'Goal created successfully',
            goal
        });
        
    } catch (error) {
        console.error('Create goal error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating goal'
        });
    }
};

/**
 * @desc    Update goal
 * @route   PUT /api/goals/:id
 * @access  Private
 */
const updateGoal = async (req, res) => {
    try {
        const goal = await Goal.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user._id
            },
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Goal updated successfully',
            goal
        });
        
    } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating goal'
        });
    }
};

/**
 * @desc    Delete goal
 * @route   DELETE /api/goals/:id
 * @access  Private
 */
const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Goal deleted successfully'
        });
        
    } catch (error) {
        console.error('Delete goal error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting goal'
        });
    }
};

/**
 * @desc    Add contribution to goal
 * @route   POST /api/goals/:id/contribute
 * @access  Private
 */
const addContribution = async (req, res) => {
    try {
        const { amount, source, notes } = req.body;
        
        const goal = await Goal.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }
        
        // Check if goal is already completed
        if (goal.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot contribute to completed goal'
            });
        }
        
        // Add contribution
        goal.contributions.push({
            amount,
            source: source || 'Manual',
            notes
        });
        
        // Update current amount
        goal.currentAmount += amount;
        
        // Check if goal is now completed
        if (goal.currentAmount >= goal.targetAmount) {
            goal.status = 'completed';
            goal.currentAmount = goal.targetAmount; // Prevent over-contribution
        }
        
        await goal.save();
        
        res.status(200).json({
            success: true,
            message: 'Contribution added successfully',
            goal
        });
        
    } catch (error) {
        console.error('Add contribution error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error adding contribution'
        });
    }
};

/**
 * @desc    Get goals summary
 * @route   GET /api/goals/summary
 * @access  Private
 */
const getGoalsSummary = async (req, res) => {
    try {
        const summary = await Goal.aggregate([
            { $match: { userId: req.user._id } },
            {
                $group: {
                    _id: null,
                    totalGoals: { $sum: 1 },
                    activeGoals: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    },
                    completedGoals: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    },
                    totalTargetAmount: { $sum: '$targetAmount' },
                    totalCurrentAmount: { $sum: '$currentAmount' }
                }
            }
        ]);
        
        const categorySummary = await Goal.aggregate([
            { $match: { userId: req.user._id } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$targetAmount' },
                    savedAmount: { $sum: '$currentAmount' }
                }
            },
            { $sort: { totalAmount: -1 } }
        ]);
        
        res.status(200).json({
            success: true,
            summary: summary[0] || {
                totalGoals: 0,
                activeGoals: 0,
                completedGoals: 0,
                totalTargetAmount: 0,
                totalCurrentAmount: 0
            },
            categorySummary
        });
        
    } catch (error) {
        console.error('Goals summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching goals summary'
        });
    }
};

module.exports = {
    getGoals,
    getGoalById,
    createGoal,
    updateGoal,
    deleteGoal,
    addContribution,
    getGoalsSummary
};