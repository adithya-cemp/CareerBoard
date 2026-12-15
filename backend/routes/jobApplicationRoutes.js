
const express = require("express");
const router = express.Router();

const {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplication,
    deleteApplication
} = require("../controllers/jobApplicationController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/")
    .post(createApplication)
    .get(getApplications);

router.route("/:id")
    .get(getApplicationById)
    .put(updateApplication)
    .delete(deleteApplication);

module.exports = router;
