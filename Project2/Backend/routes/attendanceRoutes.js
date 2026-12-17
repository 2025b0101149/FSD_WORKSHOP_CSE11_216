import express from "express";
import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";
import { today, validDate } from "../dates.js";

const router = express.Router();

async function getActiveEmployee(req, res) {
    const id = req.me || req.body.employee;
    if (!id) {
        res.status(400).json({ error: "Employee ID is required" });
        return null;
    }

    const emp = await Employee.findById(id);
    if (!emp || emp.Status !== "Active") {
        res.status(400).json({ error: "Select an active employee" });
        return null;
    }

    if (new Date(emp.DOJ) > new Date()) {
        res.status(400).json({ error: "Employee has not joined yet" });
        return null;
    }

    return emp._id;
}

router.get("/", async (req, res) => {
    const month = req.query.month || today().slice(0, 7);
    if (typeof month !== "string" || !validDate(month + "-01")) {
        return res.status(400).json({ error: "Invalid month format" });
    }

    const filter = { date: { $regex: "^" + month } };
    if (req.team) {
        filter.employee = { $in: req.team };
    }

    const records = await Attendance.find(filter)
        .populate("employee", "Name Empid")
        .sort("-checkIn");
    res.json(records);
});

router.post("/checkin", async (req, res) => {
    const employeeId = await getActiveEmployee(req, res);
    if (!employeeId) return;

    const record = await Attendance.create({
        employee: employeeId,
        date: today(),
        checkIn: new Date()
    });
    res.status(201).json(record);
});

router.post("/checkout", async (req, res) => {
    const employeeId = await getActiveEmployee(req, res);
    if (!employeeId) return;

    const filter = { employee: employeeId, date: today(), checkOut: null };
    const record = await Attendance.findOne(filter);
    if (!record) {
        return res.status(400).json({ error: "No open check-in today" });
    }

    const checkOut = new Date();
    const diffInHours = (checkOut - record.checkIn) / (1000 * 60 * 60);
    const hours = Number(diffInHours.toFixed(2));

    const updated = await Attendance.findOneAndUpdate(
        filter,
        { checkOut, hours },
        { new: true }
    );
    res.json(updated);
});

export default router;
