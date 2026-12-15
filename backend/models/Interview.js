
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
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
        company: {
            type: String,
            required: true,
            trim: true
        },
        jobTitle: {
            type: String,
            required: true,
            trim: true
        },
        interviewDate: {
            type: Date,
            required: true
        },
        interviewType: {
            type: String,
            enum: ["Technical", "HR", "Behavioral", "Online Test", "Other"],
            default: "Technical"
        },
        location: {
            type: String,
            trim: true,
            default: ""
        },
        meetingLink: {
            type: String,
            trim: true,
            default: ""
        },
        notes: {
            type: String,
            trim: true,
            default: ""
        },
        outcome: {
            type: String,
            enum: ["Pending", "Passed", "Failed", "Rescheduled"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
