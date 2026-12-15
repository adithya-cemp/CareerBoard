
const CareerGoal = require("../models/CareerGoal");
const GoalTask = require("../models/GoalTask");

const getGoals = async (req, res, next) => {
    try {
        const goals = await CareerGoal.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .lean();

        const goalIds = goals.map((goal) => goal._id);

        const tasks = await GoalTask.find({
            user: req.user._id,
            goal: { $in: goalIds }
        }).lean();

        const goalsWithProgress = goals.map((goal) => {
            const goalTasks = tasks.filter(
                (task) => task.goal.toString() === goal._id.toString()
            );

            const totalTasks = goalTasks.length;
            const completedTasks = goalTasks.filter(
                (task) => task.status === "Completed"
            ).length;

            return {
                ...goal,
                tasks: goalTasks,
                totalTasks,
                completedTasks,
                completionPercentage: totalTasks === 0
                    ? 0
                    : Math.round((completedTasks / totalTasks) * 100)
            };
        });

        res.status(200).json({
            success: true,
            goals: goalsWithProgress
        });
    } catch (error) {
        next(error);
    }
};

const createGoal = async (req, res, next) => {
    try {
        const { title, description, targetDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Goal title is required"
            });
        }

        const goal = await CareerGoal.create({
            user: req.user._id,
            title,
            description,
            targetDate: targetDate || null
        });

        res.status(201).json({
            success: true,
            message: "Career goal created successfully",
            goal
        });
    } catch (error) {
        next(error);
    }
};

const updateGoal = async (req, res, next) => {
    try {
        const updates = {};

        ["title", "description", "targetDate"].forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const goal = await CareerGoal.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: "Career goal not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Career goal updated successfully",
            goal
        });
    } catch (error) {
        next(error);
    }
};

const deleteGoal = async (req, res, next) => {
    try {
        const goal = await CareerGoal.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: "Career goal not found"
            });
        }

        await GoalTask.deleteMany({
            goal: goal._id,
            user: req.user._id
        });

        await goal.deleteOne();

        res.status(200).json({
            success: true,
            message: "Career goal and its tasks deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

const addGoalTask = async (req, res, next) => {
    try {
        const { title, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const goal = await CareerGoal.findOne({
            _id: req.params.goalId,
            user: req.user._id
        });

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: "Career goal not found"
            });
        }

        const task = await GoalTask.create({
            user: req.user._id,
            goal: goal._id,
            title,
            dueDate: dueDate || null
        });

        res.status(201).json({
            success: true,
            message: "Task added successfully",
            task
        });
    } catch (error) {
        next(error);
    }
};

const updateGoalTask = async (req, res, next) => {
    try {
        const updates = {};

        ["title", "dueDate", "status"].forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const task = await GoalTask.findOneAndUpdate(
            {
                _id: req.params.taskId,
                goal: req.params.goalId,
                user: req.user._id
            },
            updates,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Goal task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        next(error);
    }
};

const deleteGoalTask = async (req, res, next) => {
    try {
        const task = await GoalTask.findOneAndDelete({
            _id: req.params.taskId,
            goal: req.params.goalId,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Goal task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    addGoalTask,
    updateGoalTask,
    deleteGoalTask
};
