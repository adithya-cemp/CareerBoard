
const mongoose = require("mongoose");

const JobApplication = require("../models/JobApplication");
const Interview = require("../models/Interview");
const Activity = require("../models/Activity");

const getDashboard = async (req, res, next) => {
    try {
        const userId = new mongoose.Types.ObjectId(
            req.user._id.toString()
        );

        // 1. Total applications
        const totalApplications = await JobApplication.countDocuments({
            user: userId
        });

        // 2. Application counts by status
        const statusCounts = await JobApplication.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        const statusDistribution = {};
        statusCounts.forEach((item) => {
            statusDistribution[item._id] = item.count;
        });

        // 3. In-progress applications
        const inProgress =
            (statusDistribution.Applied || 0) +
            (statusDistribution.Assessment || 0) +
            (statusDistribution.Interview || 0);

        // 4. Monthly application trend (last six months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setDate(1);
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setHours(0, 0, 0, 0);

        const monthlyApplications = await JobApplication.aggregate([
            {
                $match: {
                    user: userId,
                    applicationDate: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$applicationDate" },
                        month: { $month: "$applicationDate" }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // 5. Upcoming interviews
        const upcomingInterviews = await Interview.find({
            user: userId,
            interviewDate: { $gte: new Date() },
            outcome: { $in: ["Pending", "Rescheduled"] }
        })
            .sort({ interviewDate: 1 })
            .limit(5)
            .select("company jobTitle interviewDate interviewType");

        // 6. Upcoming activities
        const upcomingActivities = await Activity.find({
            user: userId,
            dueDate: { $gte: new Date() },
            completed: false
        })
            .sort({ dueDate: 1 })
            .limit(5)
            .select("title dueDate notes");

        // 7. Overdue activities
        const overdueActivities = await Activity.find({
            user: userId,
            dueDate: { $lt: new Date() },
            completed: false
        })
            .sort({ dueDate: 1 })
            .select("title dueDate notes");

        // 8. Actual scheduled interview count
        const interviewsCount = await Interview.countDocuments({
            user: userId
        });

        res.status(200).json({
            success: true,
            statistics: {
                totalApplications,
                inProgress,
                interviews: interviewsCount,
                offers: statusDistribution["Offer Received"] || 0,
                rejections: statusDistribution.Rejected || 0,
                statusDistribution,
                monthlyApplications
            },
            reminders: {
                upcomingInterviews,
                upcomingActivities,
                overdueActivities
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDashboard };
