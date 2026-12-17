import express from "express";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import User from "../models/User.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Notification from "../models/Notification.js";
import { adminOnly } from "../auth.js";
import { validDate } from "../dates.js";

const router = express.Router();

router.get("/", async (req, res) => {
    const filter = req.team ? { _id: { $in: req.team } } : {};
    const fields = req.user.role === "Manager" ? "-Salary" : "";
    const employees = await Employee.find(filter).select(fields).populate("Department").sort("Empid");
    res.json(employees);
});

router.get("/:id", async (req, res) => {
    const filter = { Empid: Number(req.params.id) };
    if (req.team) filter._id = { $in: req.team };
    const fields = req.user.role === "Manager" ? "-Salary" : "";
    const employee = await Employee.findOne(filter).select(fields).populate("Department");
    if (!employee) return res.sendStatus(404);
    res.json(employee);
});

async function validateEmployee(req, res, next) {
    const { Name, Email, Designation, MOB, Department: id, DOJ, Salary, Status } = req.body;
    const deptExists = id ? await Department.findById(id) : null;
    if (!Name || !Email || !Designation || !MOB || !validDate(DOJ) || !Salary || !deptExists) {
        return res.status(400).json({ error: "Check employee fields, joining date, salary and department" });
    }
    req.details = { Name, Email, Designation, MOB, Department: id, DOJ, Salary, Status };
    next();
}

router.post("/", adminOnly, validateEmployee, async (req, res) => {
    const employee = await Employee.create({ ...req.details, Empid: Number(req.body.Empid) });
    res.status(201).json(employee);
});

router.put("/:id", adminOnly, validateEmployee, async (req, res) => {
    const employee = await Employee.findOne({ Empid: Number(req.params.id) });
    if (!employee) return res.sendStatus(404);
    if (employee.Email !== req.details.Email && await User.exists({ employee: employee._id })) {
        return res.status(400).json({ error: "The email is linked to a login and cannot be changed" });
    }
    if (req.details.Status === "Inactive" && await Department.exists({ manager: employee._id })) {
        return res.status(400).json({ error: "Reassign the department manager first" });
    }
    employee.set(req.details);
    await employee.save();
    res.json(employee);
});

router.delete("/:id", adminOnly, async (req, res) => {
    const emp = await Employee.findOne({ Empid: Number(req.params.id) });
    if (!emp) return res.sendStatus(404);

    const filter = { employee: emp._id };
    if (await Department.exists({ manager: emp._id }) || await Attendance.exists(filter) ||
        await Leave.exists(filter) || await Payroll.exists(filter)) {
        return res.status(409).json({ error: "Linked records exist. Reassign manager duties or mark inactive to preserve history." });
    }
    await User.deleteOne(filter);
    await Notification.deleteMany({ recipient: emp._id });
    await Employee.deleteOne({ _id: emp._id });
    res.json({ msg: "Employee deleted" });
});

export default router;
