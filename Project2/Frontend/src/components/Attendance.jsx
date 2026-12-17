import React, { useEffect, useState } from "react";
import axios from "axios";
import { showError, today } from "../api";
import EmployeeSelect from "./EmployeeSelect";

function time(date) {
    if (!date) return "Open";
    return new Date(date).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });
}

export default function Attendance({ admin, employees, attendance, loadData }) {
    const current = today().slice(0, 7);
    const [month, setMonth] = useState(current);
    const [employee, setEmployee] = useState("");
    const [records, setRecords] = useState(attendance);

    useEffect(() => {
        if (month === current) setRecords(attendance);
        else if (month) axios.get("/attendance?month=" + month)
            .then(res => setRecords(res.data)).catch(showError);
    }, [month, attendance]);

    async function mark(action) {
        try {
            await axios.post("/attendance/" + action, { employee });
            setMonth(current);
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>Attendance</h1>
        <section className="panel">
            {admin && <EmployeeSelect employees={employees} value={employee} onChange={setEmployee} />}
            <button disabled={admin && !employee} onClick={() => mark("checkin")}>Check in</button>
            <button disabled={admin && !employee} onClick={() => mark("checkout")}>Check out</button>
        </section>
        <section className="panel table-responsive">
            <h2>Monthly report · {month}</h2>
            <label>Report month<input type="month" value={month} onChange={e => setMonth(e.target.value || current)} /></label>
            <button className="light" onClick={() => window.print()}>Print report</button>
            <table className="table">
                <thead><tr><th>Employee</th><th>Days present</th><th>Completed hours</th></tr></thead>
                <tbody>{employees.map(emp => {
                    const rows = records.filter(r => r.employee._id === emp._id);
                    const hours = rows.reduce((sum, r) => sum + r.hours, 0);
                    return <tr key={emp._id}><td>{emp.Empid} · {emp.Name}</td><td>{rows.length}</td><td>{hours.toFixed(2)}</td></tr>;
                })}</tbody>
            </table>
            <h2>Daily history · IST</h2>
            <table className="table">
                <thead><tr><th>Date</th><th>Name</th><th>In</th><th>Out</th><th>Hours</th></tr></thead>
                <tbody>{records.map(r => <tr key={r._id}>
                    <td>{r.date}</td><td>{r.employee.Name}</td><td>{time(r.checkIn)}</td>
                    <td>{time(r.checkOut)}</td><td>{r.hours}</td>
                </tr>)}</tbody>
            </table>
        </section>
    </>;
}
