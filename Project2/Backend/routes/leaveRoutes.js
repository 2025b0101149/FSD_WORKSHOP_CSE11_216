import express from "express";
import Leave from "../models/Leave.js";
import Notification from "../models/Notification.js";
import { validDate, today } from "../dates.js";

const router = express.Router();

async function getBalance(employee, year) {
    const balance = { Casual: 12, Sick: 10, Earned: 15 };
    const records = await Leave.find({ employee, from: { $regex: "^" + year }, status: { $ne: "Rejected" } });
    for (const leave of records) {
        balance[leave.type] -= leave.days;
    }
    return balance;
}

router.get("/", async (req, res) => {
    const filter = req.team ? { employee: { $in: req.team } } : {};
    const records = await Leave.find(filter).populate("employee", "Name Empid").sort("-_id");
    const balance = req.me ? await getBalance(req.me, today().slice(0, 4)) : null;
    res.json({ records, balance });
});

router.post("/", async (req, res) => {
    if (!req.me) return res.sendStatus(403);
    const { type, from, to, reason } = req.body;
    const employee = req.me;
    if (!validDate(from) || !validDate(to) || from > to) {
        return res.status(400).json({ error: "Check the from and to dates" });
    }
    if (from.slice(0, 4) !== to.slice(0, 4)) {
        return res.status(400).json({ error: "Use one calendar year per request" });
    }
    if (from < req.user.employee.DOJ.toISOString().slice(0, 10)) {
        return res.status(400).json({ error: "Leave date cannot be before joining date" });
    }
    if (!["Casual", "Sick", "Earned"].includes(type) || typeof reason !== "string") {
        return res.status(400).json({ error: "Check leave type and reason" });
    }

    const days = (new Date(to) - new Date(from)) / 86400000 + 1;
    const balance = await getBalance(employee, from.slice(0, 4));
    if (days > balance[type]) return res.status(400).json({ error: "Insufficient leave balance" });

    const overlap = await Leave.exists({ employee, status: { $ne: "Rejected" }, from: { $lte: to }, to: { $gte: from } });
    if (overlap) return res.status(409).json({ error: "Overlapping leave dates" });

    const leave = await Leave.create({ employee, type, from, to, days, reason });
    res.status(201).json(leave);
});

router.put("/:id/status", async (req, res) => {
    const { status } = req.body;
    if (!["Approved", "Rejected"].includes(status)) return res.sendStatus(400);
    if (req.user.role === "Employee") return res.sendStatus(403);

    const filter = { _id: req.params.id, status: "Pending" };
    if (req.team) filter.employee = { $in: req.team, $ne: req.me };

    const leave = await Leave.findOneAndUpdate(filter, { status }, { new: true });
    if (!leave) return res.status(404).json({ error: "No matching pending team request" });
    await Notification.create({ recipient: leave.employee, message: leave.type + " leave from " + leave.from + " • " + status });
    res.json(leave);
});

export default router;
