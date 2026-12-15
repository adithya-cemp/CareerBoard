
const express = require("express");
const router = express.Router();

const {
    getGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    addGoalTask,
    updateGoalTask,
    deleteGoalTask
} = require("../controllers/goalController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/")
    .get(getGoals)
    .post(createGoal);

router.route("/:id")
    .put(updateGoal)
    .delete(deleteGoal);

router.post("/:goalId/tasks", addGoalTask);

router.route("/:goalId/tasks/:taskId")
    .put(updateGoalTask)
    .delete(deleteGoalTask);

module.exports = router;
