
const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            enum: ["Technical", "Soft", "Other"],
            default: "Technical"
        },
        proficiency: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        },
        targetLevel: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Advanced"
        },
        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
