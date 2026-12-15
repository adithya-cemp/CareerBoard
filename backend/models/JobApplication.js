
const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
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
        location: {
            type: String,
            trim: true,
            default: ""
        },
        jobType: {
            type: String,
            enum: ["Full-time", "Part-time", "Internship", "Contract", "Remote", "Other"],
            default: "Full-time"
        },
        applicationDate: {
            type: Date,
            required: true,
            default: Date.now
        },
        jobUrl: {
            type: String,
            trim: true,
            default: ""
        },
        status: {
            type: String,
            enum: [
                "Wishlist",
                "Applied",
                "Assessment",
                "Interview",
                "Offer Received",
                "Rejected",
                "Withdrawn"
            ],
            default: "Wishlist"
        },
        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
