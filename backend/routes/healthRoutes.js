
const express = require("express");
const router = express.Router();

const {
    checkServer,
    checkDatabase
} = require("../controllers/healthController");

router.get("/", checkServer);
router.get("/db", checkDatabase);

module.exports = router;
