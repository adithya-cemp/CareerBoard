
const Activity = require("../models/Activity");
const JobApplication = require("../models/JobApplication");

const getActivities = async (req, res, next) => {
    try {
        const activities = await Activity.find({ user: req.user._id })
            .populate("application", "company jobTitle status")
            .sort({ dueDate: 1 });

        const now = new Date();

        const result = activities.map((activity) => ({
            ...activity.toObject(),
            overdue: !activity.completed && activity.dueDate < now
        }));

        res.status(200).json({
            success: true,
            activities: result
        });
    } catch (error) {
        next(error);
    }
};

const createActivity = async (req, res, next) => {
    try {
        const { title, dueDate, notes, application } = req.body;

        if (!title || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Reminder title and due date are required"
            });
        }

        if (Number.isNaN(new Date(dueDate).getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid due date"
            });
        }

        if (application) {
            const ownedApplication = await JobApplication.findOne({
                _id: application,
                user: req.user._id
            });

            if (!ownedApplication) {
                return res.status(404).json({
                    success: false,
                    message: "Linked job application not found"
                });
            }
        }

        const activity = await Activity.create({
            user: req.user._id,
            application: application || null,
            title,
            dueDate,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Follow-up reminder created successfully",
            activity
        });
    } catch (error) {
        next(error);
    }
};

const updateActivity = async (req, res, next) => {
    try {
        const allowedFields = [
            "title",
            "dueDate",
            "notes",
            "completed"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (req.body.application !== undefined) {
            if (req.body.application === null || req.body.application === "") {
                updates.application = null;
            } else {
                const ownedApplication = await JobApplication.findOne({
                    _id: req.body.application,
                    user: req.user._id
                });

                if (!ownedApplication) {
                    return res.status(404).json({
                        success: false,
                        message: "Linked job application not found"
                    });
                }

                updates.application = req.body.application;
            }
        }

        const activity = await Activity.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Reminder not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Reminder updated successfully",
            activity
        });
    } catch (error) {
        next(error);
    }
};

const deleteActivity = async (req, res, next) => {
    try {
        const activity = await Activity.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Reminder not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Reminder deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getActivities,
    createActivity,
    updateActivity,
    deleteActivity
};
