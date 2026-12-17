import React from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { showError, today, money } from "../api";

function Bar({ name, count, total }) {
    return <div className="mb-3">
        <div className="d-flex justify-content-between"><span>{name}</span><b>{count}</b></div>
        <div className="progress"><div className="progress-bar" style={{ width: count * 100 / (total || 1) + "%" }} /></div>
    </div>;
}

export default function Dashboard({ employees, attendance, departments, payroll, leaves, notices, user, admin, loadData }) {
    const day = today();
    const active = employees.filter(e => e.Status === "Active" && e.DOJ.slice(0, 10) <= day);
    const present = active.filter(e => attendance.some(r => r.employee._id === e._id && r.date === day));
    const absent = active.filter(e => !present.includes(e));
    const pending = leaves.records.filter(r => r.status === "Pending");
    const slips = payroll.filter(r => r.month === day.slice(0, 7));
    const net = slips.reduce((sum, r) => sum + r.net, 0);

    async function read(id) {
        try {
            await axios.put("/notifications/" + id);
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>{admin ? "Workforce overview" : "Welcome, " + user.employee.Name}</h1>
        {admin && !departments.length && <p>Start by <Link to="/departments">creating a department</Link>, then add employees.</p>}
        {user.role === "Manager" && <p>Counts include your assigned teams and you. Payroll is personal.</p>}
        {notices.map(n => <div className="panel" key={n._id}>
            {n.message} <button className="light" onClick={() => read(n._id)}>Mark read</button>
        </div>)}
        <div className="fields stats">
            <Link to="/employees">Employees<b>{employees.length}</b></Link>
            <Link to="/attendance">Present today<b>{present.length}</b></Link>
            <Link to="/attendance">Absent today<b>{absent.length}</b></Link>
            <Link to="/leaves">Pending leave<b>{pending.length}</b></Link>
            <Link to="/payroll">{admin ? "Payroll" : "My pay"} · {day.slice(0, 7)}<b>{money(net)}</b></Link>
        </div>
        <div className="cards">
            <section className="panel">
                <h2>Attendance today</h2>
                <Bar name="Present" count={present.length} total={active.length} />
                <Bar name="Absent" count={absent.length} total={active.length} />
                <small>Absent counts active staff who have joined but haven’t checked in, including staff on leave.</small>
                <details className="mt-3"><summary>View names</summary>
                    <p>Present · {present.map(e => e.Name).join(", ") || "None"}</p>
                    <p>Absent · {absent.map(e => e.Name).join(", ") || "None"}</p>
                </details>
            </section>
            <section className="panel">
                <h2>Employees by department</h2>
                {departments.map(d => <Bar key={d._id} name={d.name} total={employees.length}
                    count={employees.filter(e => e.Department._id === d._id).length} />)}
            </section>
        </div>
    </>;
}
