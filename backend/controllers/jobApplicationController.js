
const JobApplication = require("../models/JobApplication");

const allowedFields = [
    "company",
    "jobTitle",
    "location",
    "jobType",
    "applicationDate",
    "jobUrl",
    "status",
    "notes"
];

// Create application
const createApplication = async (req, res, next) => {
    try {
        const { company, jobTitle } = req.body;

        if (!company || !jobTitle) {
            return res.status(400).json({
                success: false,
                message: "Company and job title are required"
            });
        }

        const data = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                data[field] = req.body[field];
            }
        });

        const application = await JobApplication.create({
            ...data,
            user: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Job application created successfully",
            application
        });
    } catch (error) {
        next(error);
    }
};

// Get all applications with pagination and filters
const getApplications = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            company,
            startDate,
            endDate,
            search
        } = req.query;

        const currentPage = Math.max(parseInt(page, 10) || 1, 1);
        const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

        const filter = { user: req.user._id };

        if (status) filter.status = status;

        if (company) {
            filter.company = { $regex: company, $options: "i" };
        }

        if (search) {
            filter.$or = [
                { company: { $regex: search, $options: "i" } },
                { jobTitle: { $regex: search, $options: "i" } }
            ];
        }

        if (startDate || endDate) {
            filter.applicationDate = {};

            if (startDate) {
                filter.applicationDate.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.applicationDate.$lte = end;
            }
        }

        const total = await JobApplication.countDocuments(filter);

        const applications = await JobApplication.find(filter)
            .sort({ applicationDate: -1, createdAt: -1 })
            .skip((currentPage - 1) * pageSize)
            .limit(pageSize);

        res.status(200).json({
            success: true,
            applications,
            pagination: {
                total,
                page: currentPage,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize)
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get one application
const getApplicationById = async (req, res, next) => {
    try {
        const application = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            application
        });
    } catch (error) {
        next(error);
    }
};

// Update application
const updateApplication = async (req, res, next) => {
    try {
        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const application = await JobApplication.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job application updated successfully",
            application
        });
    } catch (error) {
        next(error);
    }
};

// Delete application
const deleteApplication = async (req, res, next) => {
    try {
        const application = await JobApplication.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job application deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplication,
    deleteApplication
};
