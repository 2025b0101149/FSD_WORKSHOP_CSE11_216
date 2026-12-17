import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";

const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Please set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
}

await mongoose.connect(MONGO_URI);
await User.create({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "Admin" });
console.log("Admin created.");
await mongoose.disconnect();
