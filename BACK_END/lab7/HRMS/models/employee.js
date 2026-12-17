import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data"
);
const dataFile = path.join(dataDirectory, "employees.json");
const employeeFields = [
  "employeeId",
  "name",
  "email",
  "phone",
  "department",
  "designation",
  "salary",
  "dateOfJoining",
  "status",
];

let writeQueue = Promise.resolve();

function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function serializeWrite(operation) {
  const result = writeQueue.then(operation);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

async function readEmployees(waitForWrites = true) {
  if (waitForWrites) await writeQueue;

  try {
    const contents = await readFile(dataFile, "utf8");
    const employees = JSON.parse(contents);
    if (!Array.isArray(employees)) {
      throw new Error("Employee data file must contain a JSON array.");
    }
    return employees;
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeEmployees(employees) {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryFile = `${dataFile}.${process.pid}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(employees, null, 2), "utf8");
  await rename(temporaryFile, dataFile);
}

function normalizeEmployee(input, existing) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw createError("Request body must be a JSON object", 400);
  }

  const requiredString = (value, message) => {
    if (typeof value !== "string" || !value.trim()) {
      throw createError(message, 400);
    }
    return value.trim();
  };
  const employeeId = requiredString(input.employeeId, "Employee ID is required")
    .toUpperCase();
  const name = requiredString(input.name, "Employee name is required");
  const email = requiredString(input.email, "Email is required").toLowerCase();
  const department = requiredString(input.department, "Department is required");
  const designation = requiredString(input.designation, "Designation is required");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError("Enter a valid email address", 400);
  }

  if (
    input.salary === undefined ||
    input.salary === null ||
    (typeof input.salary === "string" && !input.salary.trim())
  ) {
    throw createError("Salary is required", 400);
  }
  const salary = Number(input.salary);
  if (!Number.isFinite(salary)) {
    throw createError("Salary must be a number", 400);
  }
  if (salary < 0) throw createError("Salary cannot be negative", 400);

  const dateOfJoining = input.dateOfJoining ?? new Date().toISOString();
  const parsedDate = new Date(dateOfJoining);
  if (Number.isNaN(parsedDate.getTime())) {
    throw createError("Invalid dateOfJoining", 400);
  }

  const status = input.status ?? "Active";
  if (!["Active", "On Leave", "Resigned"].includes(status)) {
    throw createError("Invalid status", 400);
  }

  const now = new Date().toISOString();
  return {
    _id: existing?._id ?? randomBytes(12).toString("hex"),
    employeeId,
    name,
    email,
    phone: input.phone == null ? "" : String(input.phone).trim(),
    department,
    designation,
    salary,
    dateOfJoining: parsedDate.toISOString(),
    status,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    __v: existing?.__v ?? 0,
  };
}

function assertUnique(employees, employee, excludedId) {
  const duplicateId = employees.some(
    (item) => item._id !== excludedId && item.employeeId === employee.employeeId
  );
  if (duplicateId) throw createError("employeeId already exists", 409);

  const duplicateEmail = employees.some(
    (item) => item._id !== excludedId && item.email === employee.email
  );
  if (duplicateEmail) throw createError("email already exists", 409);
}

export async function listEmployees() {
  const employees = await readEmployees();
  return employees.sort((first, second) =>
    first.employeeId.localeCompare(second.employeeId)
  );
}

export async function findEmployee(employeeId) {
  const employees = await readEmployees();
  return employees.find(
    (employee) => employee.employeeId === employeeId.toUpperCase()
  );
}

export async function createEmployee(input) {
  return serializeWrite(async () => {
    const employees = await readEmployees(false);
    const employee = normalizeEmployee(input);
    assertUnique(employees, employee);
    employees.push(employee);
    await writeEmployees(employees);
    return employee;
  });
}

export async function updateEmployee(employeeId, input) {
  return serializeWrite(async () => {
    const employees = await readEmployees(false);
    const index = employees.findIndex(
      (employee) => employee.employeeId === employeeId.toUpperCase()
    );
    if (index === -1) return null;

    const updates = {};
    for (const field of employeeFields) {
      if (Object.hasOwn(input ?? {}, field)) updates[field] = input[field];
    }
    const employee = normalizeEmployee(
      { ...employees[index], ...updates },
      employees[index]
    );
    assertUnique(employees, employee, employees[index]._id);
    employees[index] = employee;
    await writeEmployees(employees);
    return employee;
  });
}

export async function deleteEmployee(employeeId) {
  return serializeWrite(async () => {
    const employees = await readEmployees(false);
    const index = employees.findIndex(
      (employee) => employee.employeeId === employeeId.toUpperCase()
    );
    if (index === -1) return null;

    const [employee] = employees.splice(index, 1);
    await writeEmployees(employees);
    return employee;
  });
}
