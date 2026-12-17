import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Notification from "./models/Notification.js";
import authRoutes from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import { loginRequired } from "./auth.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use((req, res, next) => {
    if (!req.body) req.body = {};
    next();
});
app.use(express.static("Frontend/dist"));

app.use("/api/auth", authRoutes);
app.use("/api", loginRequired);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payroll", payrollRoutes);

app.get("/api/notifications", async (req, res) => {
    if (!req.me) return res.json([]);
    res.json(await Notification.find({ recipient: req.me, read: false }).sort("-_id"));
});

app.put("/api/notifications/:id", async (req, res) => {
    if (!req.me) return res.sendStatus(403);
    await Notification.updateOne({ _id: req.params.id, recipient: req.me }, { read: true });
    res.json({ msg: "Read" });
});

app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: "Server error" });
});

await mongoose.connect(process.env.MONGO_URI);
console.log("MongoDB Connected");
const port = process.env.PORT || 3000;
export const server = app.listen(port, () => console.log("Server running on port " + port));
