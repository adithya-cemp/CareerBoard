
const Skill = require("../models/Skill");

const getSkills = async (req, res, next) => {
    try {
        const skills = await Skill.find({ user: req.user._id })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, skills });
    } catch (error) {
        next(error);
    }
};

const createSkill = async (req, res, next) => {
    try {
        const { name, category, proficiency, targetLevel, notes } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Skill name is required"
            });
        }

        const skill = await Skill.create({
            user: req.user._id,
            name,
            category,
            proficiency,
            targetLevel,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Skill added successfully",
            skill
        });
    } catch (error) {
        next(error);
    }
};

const updateSkill = async (req, res, next) => {
    try {
        const allowedFields = [
            "name", "category", "proficiency", "targetLevel", "notes"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const skill = await Skill.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Skill updated successfully",
            skill
        });
    } catch (error) {
        next(error);
    }
};

const deleteSkill = async (req, res, next) => {
    try {
        const skill = await Skill.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Skill deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSkills,
    createSkill,
    updateSkill,
    deleteSkill
};
