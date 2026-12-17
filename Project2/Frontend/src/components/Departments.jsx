import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { showError } from "../api";
import EmployeeSelect from "./EmployeeSelect";

export default function Departments({ admin, departments, employees, managers, loadData }) {
    const [id, setId] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [manager, setManager] = useState("");

    function edit(dept) {
        setId(dept._id || "");
        setName(dept.name || "");
        setDescription(dept.description || "");
        setManager(dept.manager?._id || "");
    }

    async function save(e) {
        e.preventDefault();
        try {
            const data = { name, description, manager };
            if (id) await axios.put("/departments/" + id, data);
            else await axios.post("/departments", data);
            edit({});
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>Departments</h1>
        {admin && <form className="panel" onSubmit={save}>
            <h2>{id ? "Edit department" : "New department"}</h2>
            <div className="fields">
                <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>
                <label>Description<input value={description} onChange={e => setDescription(e.target.value)} /></label>
                <EmployeeSelect title="Manager" employees={managers} value={manager} onChange={setManager} required={false} />
            </div>
            <button>Save department</button>
            {id && <button type="button" className="light" onClick={() => edit({})}>Cancel</button>}
        </form>}
        <div className="cards">
            {departments.map(d => <section className="panel" key={d._id}>
                <h2>{d.name}</h2>
                <p>{d.description}</p>
                <div>Manager · {d.manager?.Name || "Unassigned"}</div>
                <Link to={"/employees?department=" + d._id}>
                    View employees ({employees.filter(emp => emp.Department._id === d._id).length})
                </Link>
                {admin && <div className="mt-3"><button onClick={() => edit(d)}>Edit</button></div>}
            </section>)}
        </div>
    </>;
}
