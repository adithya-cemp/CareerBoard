
const mongoose = require("mongoose");

const checkServer = (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareerBoard API is running"
    });
};

const checkDatabase = (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        message: isConnected
            ? "MongoDB is connected"
            : "MongoDB is not connected"
    });
};

module.exports = { checkServer, checkDatabase };
