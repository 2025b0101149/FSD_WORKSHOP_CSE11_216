import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { money, showError } from "../api";
import EmployeeForm from "./EmployeeForm";

export default function Employees({ employees, departments, admin, loadData, user }) {
    const [search, setSearch] = useState("");
    const [params, setParams] = useSearchParams();
    const department = params.get("department") || "";
    const [status, setStatus] = useState("");
    const [edit, setEdit] = useState(null);

    const filtered = employees.filter(emp => {
        const text = emp.Empid + " " + emp.Name + " " + emp.Email + " " + emp.Designation;
        return text.toLowerCase().includes(search.toLowerCase()) &&
            (!department || emp.Department._id === department) && (!status || emp.Status === status);
    });

    async function remove(id) {
        if (!confirm("Delete employee " + id + " and their login?")) return;
        try {
            await axios.delete("/employees/" + id);
            setEdit(null);
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>{user.role === "Employee" ? "My profile" : "Employees"}</h1>
        {admin && !edit && <button className="mb-3" onClick={() => setEdit({})}>+ Add employee</button>}
        {edit && <EmployeeForm key={edit.Empid || "new"} {...{ edit, setEdit, departments, loadData }} />}
        {user.role !== "Employee" && <div className="fields mb-3">
            <label>Search<input placeholder="ID, name, email or job" value={search} onChange={e => setSearch(e.target.value)} /></label>
            <label>Department<select value={department} onChange={e => setParams({ department: e.target.value })}>
                <option value="">All departments</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select></label>
            <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>
                <option value="">All statuses</option><option>Active</option><option>Inactive</option>
            </select></label>
        </div>}
        {!filtered.length && <p>No employees found.</p>}
        <div className="cards">
            {filtered.map(emp => <section className="panel" key={emp._id}>
                <small>#{emp.Empid} · {emp.Status}</small>
                <h2>{emp.Name}</h2>
                <p>{emp.Designation} · {emp.Department.name}</p>
                <div>{emp.Email}</div><div>{emp.MOB}</div>
                <div>Joined {emp.DOJ.slice(0, 10)}</div>
                {emp.Salary !== undefined && <div>Monthly salary {money(emp.Salary)}</div>}
                {admin && <div className="mt-3">
                    <button onClick={() => { setEdit(emp); window.scrollTo(0, 0); }}>Edit</button>
                    <button className="danger" onClick={() => remove(emp.Empid)}>Delete</button>
                    <details className="mt-3"><summary>Register login</summary>
                        <Register emp={emp} loadData={loadData} />
                    </details>
                </div>}
            </section>)}
        </div>
    </>;
}

function Register({ emp, loadData }) {
    const [role, setRole] = useState("Employee");
    const [password, setPassword] = useState("");

    async function register(e) {
        e.preventDefault();
        try {
            const res = await axios.post("/auth/register", { Empid: emp.Empid, role, password });
            setPassword("");
            alert(res.data.msg);
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <form onSubmit={register}>
        <label>Role<select value={role} onChange={e => setRole(e.target.value)}>
            <option>Employee</option><option>Manager</option>
        </select></label>
        <label>New password<input type="password" autoComplete="new-password" minLength="10" required
            value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button>Create login</button>
    </form>;
}
