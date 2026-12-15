
const User = require("../models/User");
const JobApplication = require("../models/JobApplication");

const getAdminDashboard = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments();

        const totalApplications = await JobApplication.countDocuments();

        const applicationStatusCounts = await JobApplication.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        const recentUsers = await User.find()
            .select("name email role createdAt")
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            statistics: {
                totalUsers,
                totalApplications,
                applicationStatusCounts
            },
            recentUsers
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAdminDashboard };
