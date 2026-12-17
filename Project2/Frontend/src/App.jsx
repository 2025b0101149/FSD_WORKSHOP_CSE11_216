import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import axios from "axios";
import { logout, showError, today } from "./api";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Employees from "./components/Employees";
import Departments from "./components/Departments";
import Attendance from "./components/Attendance";
import Leaves from "./components/Leaves";
import Payroll from "./components/Payroll";

export default function App() {
    const [data, setData] = useState(null);
    const loggedIn = sessionStorage.getItem("token");

    async function loadData() {
        try {
            const user = (await axios.get("/auth/me")).data;
            const admin = user.role === "Admin";
            const employees = (await axios.get("/employees")).data;
            const departments = (await axios.get("/departments")).data;
            const managers = admin ? (await axios.get("/departments/list/managers")).data : [];
            const attendance = (await axios.get("/attendance")).data;
            const leaves = (await axios.get("/leaves")).data;
            const payroll = (await axios.get("/payroll")).data;
            const notices = (await axios.get("/notifications")).data;
            setData({ user, admin, employees, departments, managers, attendance, leaves, payroll, notices, loadData });
        } catch (error) {
            showError(error);
        }
    }

    useEffect(() => {
        if (loggedIn) loadData();
    }, []);

    if (!loggedIn) return <Login />;
    if (!data) return <main className="container py-5"><button onClick={loadData}>Reload portal</button></main>;

    return <>
        <header>
            <div className="container d-flex align-items-center gap-3 flex-wrap">
                <strong className="brand me-auto">HRMS</strong>
                <span>{data.user.employee?.Name} · {data.user.role}</span>
                <button onClick={logout}>Sign out</button>
            </div>
            <nav className="container">
                <NavLink to="/">Dashboard</NavLink>
                <NavLink to="/employees">{data.user.role === "Employee" ? "My profile" : "Employees"}</NavLink>
                <NavLink to="/departments">Departments</NavLink>
                <NavLink to="/attendance">Attendance</NavLink>
                <NavLink to="/leaves">Leave</NavLink>
                <NavLink to="/payroll">Payroll</NavLink>
            </nav>
        </header>
        <main className="container py-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <small>STAFF PORTAL &nbsp; / &nbsp; {today()} IST</small>
                <button className="light" onClick={loadData}>Refresh</button>
            </div>
            <Routes>
                <Route path="/" element={<Dashboard {...data} />} />
                <Route path="/employees" element={<Employees {...data} />} />
                <Route path="/departments" element={<Departments {...data} />} />
                <Route path="/attendance" element={<Attendance {...data} />} />
                <Route path="/leaves" element={<Leaves {...data} />} />
                <Route path="/payroll" element={<Payroll {...data} />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </main>
    </>;
}
