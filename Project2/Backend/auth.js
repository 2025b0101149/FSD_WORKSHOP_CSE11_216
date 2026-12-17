import User from "./models/User.js";
import Employee from "./models/Employee.js";
import Department from "./models/Department.js";
export async function loginRequired(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader ? authHeader.split(" ")[1] : null;
        if (!token) {
            return res.status(401).json({ error: "Please login again" });
        }

        req.user = await User.findById(token).populate("employee");
    } catch {
        return res.status(401).json({ error: "Please login again" });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Please login again" });
    }
    if (req.user.role === "Admin") {
        return next();
    }

    const emp = req.user.employee;
    if (!emp || emp.Status !== "Active") {
        return res.status(401).json({ error: "Account is inactive" });
    }

    req.me = emp._id;
    req.team = [req.me];
    if (req.user.role === "Manager") {
        const departments = await Department.find({ manager: req.me });
        const deptIds = departments.map((d) => d._id);
        const teamEmployees = await Employee.find({ Department: { $in: deptIds } });
        for (const member of teamEmployees) {
            req.team.push(member._id);
        }
    }
    next();
}

export function adminOnly(req, res, next) {
    if (req.user.role !== "Admin") return res.status(403).json({ error: "Admin only" });
    next();
}
