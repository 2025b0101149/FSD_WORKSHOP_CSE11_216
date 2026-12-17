import express from "express";
import Department from "../models/Department.js";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { adminOnly } from "../auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
    const filter = {};
    if (req.team) filter._id = { $in: await Employee.find({ _id: { $in: req.team } }).distinct("Department") };
    res.json(await Department.find(filter).populate("manager", "Name Empid").sort("name"));
});

async function checkDepartment(req, res, next) {
    const { name, description, manager } = req.body;
    if (description !== undefined && typeof description !== "string") return res.sendStatus(400);
    if (typeof name !== "string" || !name) {
        return res.status(400).json({ error: "Enter a department name" });
    }
    if (manager) {
        const isManager = await User.exists({ employee: manager, role: "Manager" });
        const isActive = await Employee.exists({ _id: manager, Status: "Active" });
        if (!isManager || !isActive) {
            return res.status(400).json({ error: "Register an active Manager first" });
        }
    }
    req.details = { name, description, manager: manager || null };
    next();
}

router.post("/", adminOnly, checkDepartment, async (req, res) => {
    res.status(201).json(await Department.create(req.details));
});

router.put("/:id", adminOnly, checkDepartment, async (req, res) => {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.details, { new: true });
    if (!dept) return res.sendStatus(404);
    res.json(dept);
});

router.get("/list/managers", adminOnly, async (req, res) => {
    const ids = await User.find({ role: "Manager" }).distinct("employee");
    res.json(await Employee.find({ _id: { $in: ids }, Status: "Active" }).select("Name Empid"));
});

export default router;
