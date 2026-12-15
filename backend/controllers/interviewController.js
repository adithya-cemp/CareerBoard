
const Interview = require("../models/Interview");
const JobApplication = require("../models/JobApplication");

const getInterviews = async (req, res, next) => {
    try {
        const interviews = await Interview.find({ user: req.user._id })
            .populate("application", "company jobTitle status")
            .sort({ interviewDate: 1 });

        res.status(200).json({ success: true, interviews });
    } catch (error) {
        next(error);
    }
};

const createInterview = async (req, res, next) => {
    try {
        const {
            application,
            company,
            jobTitle,
            interviewDate,
            interviewType,
            location,
            meetingLink,
            notes
        } = req.body;

        if (!company || !jobTitle || !interviewDate) {
            return res.status(400).json({
                success: false,
                message: "Company, job title and interview date are required"
            });
        }

        if (Number.isNaN(new Date(interviewDate).getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid interview date"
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

        const interview = await Interview.create({
            user: req.user._id,
            application: application || null,
            company,
            jobTitle,
            interviewDate,
            interviewType,
            location,
            meetingLink,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Interview scheduled successfully",
            interview
        });
    } catch (error) {
        next(error);
    }
};

const updateInterview = async (req, res, next) => {
    try {
        const allowedFields = [
            "company",
            "jobTitle",
            "interviewDate",
            "interviewType",
            "location",
            "meetingLink",
            "notes",
            "outcome"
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

        const interview = await Interview.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Interview updated successfully",
            interview
        });
    } catch (error) {
        next(error);
    }
};

const deleteInterview = async (req, res, next) => {
    try {
        const interview = await Interview.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Interview deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getInterviews,
    createInterview,
    updateInterview,
    deleteInterview
};
