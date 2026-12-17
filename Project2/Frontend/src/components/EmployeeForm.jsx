import React, { useState } from "react";
import axios from "axios";
import { showError } from "../api";

export default function EmployeeForm({ edit, setEdit, departments, loadData }) {
    const [formData, setFormData] = useState({
        Empid: "", Name: "", Email: "", MOB: "", Designation: "", Salary: "", Status: "Active",
        ...edit, Department: edit.Department?._id || "", DOJ: edit.DOJ?.slice(0, 10) || ""
    });

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            if (edit.Empid) await axios.put("/employees/" + edit.Empid, formData);
            else await axios.post("/employees", formData);
            setEdit(null);
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <form className="panel" onSubmit={handleSubmit}>
        <h2>{edit.Empid ? "Edit employee" : "New employee"}</h2>
        <div className="fields">
            <label>Employee ID<input name="Empid" type="number" min="1" required disabled={!!edit.Empid} value={formData.Empid} onChange={handleChange} /></label>
            <label>Name<input name="Name" required value={formData.Name} onChange={handleChange} /></label>
            <label>Email<input name="Email" required type="email" value={formData.Email} onChange={handleChange} /></label>
            <label>Phone<input name="MOB" required pattern="[0-9]{10}" value={formData.MOB} onChange={handleChange} /></label>
            <label>Designation<input name="Designation" required value={formData.Designation} onChange={handleChange} /></label>
            <label>Joining date<input name="DOJ" type="date" required value={formData.DOJ} onChange={handleChange} /></label>
            <label>Monthly gross (₹)<input name="Salary" type="number" required min="0" value={formData.Salary} onChange={handleChange} /></label>
            <label>Department<select name="Department" required value={formData.Department} onChange={handleChange}>
                <option value="">Select department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select></label>
            <label>Status<select name="Status" value={formData.Status} onChange={handleChange}>
                <option>Active</option><option>Inactive</option>
            </select></label>
        </div>
        <button>Save employee</button>
        <button type="button" className="light" onClick={() => setEdit(null)}>Cancel</button>
    </form>;
}
