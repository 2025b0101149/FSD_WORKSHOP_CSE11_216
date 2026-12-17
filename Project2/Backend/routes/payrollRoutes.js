import express from "express";
import Payroll from "../models/Payroll.js";
import Employee from "../models/Employee.js";
import Notification from "../models/Notification.js";
import { adminOnly } from "../auth.js";
import { validDate } from "../dates.js";

const router = express.Router();

router.get("/", async (req, res) => {
    const filter = req.me ? { employee: req.me } : {};
    res.json(await Payroll.find(filter).populate("employee", "Empid").sort("-month"));
});

router.post("/", adminOnly, async (req, res) => {
    const { employee, month } = req.body;
    if (typeof employee !== "string" || typeof month !== "string" || !validDate(month + "-01")) {
        return res.sendStatus(400);
    }
    const emp = await Employee.findById(employee);
    if (!emp || emp.Status !== "Active" || month < emp.DOJ.toISOString().slice(0, 7)) {
        return res.status(400).json({ error: "Check employee status and joining month" });
    }

    const basic = Math.round(emp.Salary * 0.8);
    const allowance = emp.Salary - basic;
    const deduction = Math.round(basic * 0.1);
    const net = basic + allowance - deduction;

    const slip = await Payroll.create({
        employee, month, name: emp.Name, designation: emp.Designation, basic, allowance, deduction, net
    });
    await Notification.create({ recipient: employee, message: "Salary slip available for " + month });
    res.status(201).json(slip);
});

export default router;
