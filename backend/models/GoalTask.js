
const mongoose = require("mongoose");

const goalTaskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        goal: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CareerGoal",
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        dueDate: {
            type: Date,
            default: null
        },
        status: {
            type: String,
            enum: ["Pending", "Completed"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("GoalTask", goalTaskSchema);
