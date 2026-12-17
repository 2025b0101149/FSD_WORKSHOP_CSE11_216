import express from "express";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { loginRequired, adminOnly } from "../auth.js";

const router = express.Router();

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") return res.sendStatus(400);

    const user = await User.findOne({ email }).populate("employee");
    if (!user || password !== user.password) {
        return res.status(401).json({ error: "Incorrect email or password" });
    }
    if (user.role !== "Admin" && user.employee?.Status !== "Active") {
        return res.status(401).json({ error: "Account is inactive" });
    }

    res.json({ token: user._id });
});

router.post("/register", loginRequired, adminOnly, async (req, res) => {
    const { Empid, password, role } = req.body;
    if (!["Employee", "Manager"].includes(role) || typeof password !== "string" || !password) {
        return res.status(400).json({ error: "Please provide a valid role and password" });
    }

    const emp = await Employee.findOne({ Empid: Number(Empid), Status: "Active" });
    if (!emp) return res.status(404).json({ error: "Active employee not found" });

    await User.create({ email: emp.Email, password, role, employee: emp._id });
    res.status(201).json({ msg: "Login created for " + emp.Email });
});

router.get("/me", loginRequired, (req, res) => res.json(req.user));
export default router;
