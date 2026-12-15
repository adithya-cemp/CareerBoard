
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "JobApplication",
            default: null
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        dueDate: {
            type: Date,
            required: true
        },
        notes: {
            type: String,
            trim: true,
            default: ""
        },
        completed: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);
