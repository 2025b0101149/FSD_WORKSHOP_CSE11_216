import React from "react";

export default function EmployeeSelect({ employees, value, onChange, title = "Employee", required = true }) {
    return <label>{title}
        <select required={required} value={value} onChange={e => onChange(e.target.value)}>
            <option value="">{required ? "Select employee" : "Unassigned"}</option>
            {employees.filter(emp => emp.Status !== "Inactive").map(emp =>
                <option key={emp._id} value={emp._id}>{emp.Empid} · {emp.Name}</option>
            )}
        </select>
    </label>;
}
