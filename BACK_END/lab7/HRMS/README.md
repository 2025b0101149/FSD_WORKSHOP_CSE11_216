# HRMS Employee Management API

A simple Express REST API for managing employee records. Records are stored locally in `data/employees.json`.

## Setup

1. Install Node.js.
2. In this folder, install the dependencies:

   ```sh
   npm install
   ```

3. Optionally copy `.env.example` to `.env` to set a different port. `.env` is ignored by Git.
4. Start the server:

   ```sh
   npm run dev
   ```

The API is available at `http://localhost:3000`. Employee data persists in `data/employees.json`, which is created the first time a record is posted.

Use `GET /` for the basic health/status response.

API requests should use JSON with the `Content-Type: application/json` header.

## Employee fields

Required: `employeeId`, `name`, `email`, `department`, `designation`, and `salary`.

Optional: `phone`, `dateOfJoining`, and `status` (`Active`, `On Leave`, or `Resigned`). Employee IDs are stored in uppercase; employee IDs and email addresses must be unique.

Example request body:

```json
{
  "employeeId": "EMP001",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "department": "Engineering",
  "designation": "Software Developer",
  "salary": 50000,
  "dateOfJoining": "2026-01-15",
  "status": "Active"
}
```

## CRUD endpoints

| Method | Endpoint | Operation |
| --- | --- | --- |
| `POST` | `/api/employees` | Create an employee (send the JSON body above) |
| `GET` | `/api/employees` | List all employees |
| `GET` | `/api/employees/EMP001` | Get one employee by employee ID |
| `PUT` | `/api/employees/EMP001` | Update employee fields (send changed fields as JSON) |
| `DELETE` | `/api/employees/EMP001` | Delete an employee |

Use `Content-Type: application/json` when sending request bodies. The API returns `400` for invalid employee data, `404` when an employee or route is not found, and `409` when an employee ID or email is already in use.
