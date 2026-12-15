
require("dotenv").config();

const dns = require("dns");
const mongoose = require("mongoose");
const User = require("../models/User");

// Use Google's DNS servers (same fix as backend/config/db.js)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const makeAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();

        if (!email) {
            throw new Error("ADMIN_EMAIL is missing in .env");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOneAndUpdate(
            { email },
            { role: "admin" },
            { new: true }
        ).select("name email role");

        if (!user) {
            throw new Error(
                "User not found. Register your account first."
            );
        }

        console.log("Admin access successfully assigned!");
        console.log(user);

    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

makeAdmin();
