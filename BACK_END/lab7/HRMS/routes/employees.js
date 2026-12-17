import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  findEmployee,
  listEmployees,
  updateEmployee,
} from "../models/employee.js";

const router = Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/", async (req, res, next) => {
  try {
    const employees = await listEmployees();
    res.status(200).json({ data: employees });
  } catch (error) {
    next(error);
  }
});

router.get("/:employeeId", async (req, res, next) => {
  try {
    const employee = await findEmployee(req.params.employeeId);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json({ data: employee });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const employee = await createEmployee(req.body);
    res.status(201).json({ message: "Employee created", data: employee });
  } catch (error) {
    next(error);
  }
});

router.put("/:employeeId", async (req, res, next) => {
  try {
    const employee = await updateEmployee(req.params.employeeId, req.body);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json({ message: "Employee updated", data: employee });
  } catch (error) {
    next(error);
  }
});

router.delete("/:employeeId", async (req, res, next) => {
  try {
    const employee = await deleteEmployee(req.params.employeeId);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json({ message: "Employee deleted", data: employee });
  } catch (error) {
    next(error);
  }
});

export default router;
