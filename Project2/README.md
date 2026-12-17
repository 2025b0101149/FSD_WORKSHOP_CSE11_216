# HRMS Workshop

This project includes the Express API and React frontend for the workshop HRMS.

The React application is served from the `Frontend` directory.

A simple Human Resource Management System (HRMS) built with Node.js, Express, MongoDB, and React.

## Prerequisites

- Node.js (v22+)
- MongoDB running locally on port `27017`

## Setup & Run

1. Install dependencies:
   ```powershell
   npm install
   ```

2. Create `.env` from `.env.example` and set your local MongoDB URI and admin credentials:
   ```powershell
   Copy-Item .env.example .env
   ```
   Example `.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/hrms
   ADMIN_EMAIL=admin@example.org
   ADMIN_PASSWORD=yourpassword
   ```

3. Create the Admin account (run once):
   ```powershell
   npm run admin
   ```

4. Build the frontend and start the server:
   ```powershell
   npm run build
   npm start
   ```

5. Open `http://localhost:3000` in your browser and log in with your admin credentials.

For frontend development with live reload, run `npm run dev` in a second terminal while the backend is running.

## Features

- **Admin**: Manage departments, employees, user logins, attendance, leave approvals, and payroll.
- **Manager**: View assigned department staff, mark attendance, and approve or reject team leave requests.
- **Employee**: Mark daily check-in/check-out, apply for leaves, view salary slips, and check notifications.
