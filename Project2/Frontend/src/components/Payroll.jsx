import React, { useState } from "react";
import axios from "axios";
import { money, showError, today } from "../api";
import EmployeeSelect from "./EmployeeSelect";

export default function Payroll({ admin, employees, payroll, loadData }) {
    const [employee, setEmployee] = useState("");
    const [month, setMonth] = useState(today().slice(0, 7));
    const [slip, setSlip] = useState(null);
    const rows = payroll.filter(r => r.month === month);

    async function generate(e) {
        e.preventDefault();
        try {
            await axios.post("/payroll", { employee, month });
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>Payroll</h1>
        <form className="panel" onSubmit={generate}>
            <div className="fields">
                <label>Pay month<input type="month" required value={month} onChange={e => setMonth(e.target.value)} /></label>
                {admin && <EmployeeSelect employees={employees} value={employee} onChange={setEmployee} />}
            </div>
            {admin && <button>Generate slip</button>}
            <p className="mt-3 mb-0">{rows.length} slips · Net pay {money(rows.reduce((sum, r) => sum + r.net, 0))}</p>
        </form>
        <section className="panel table-responsive">
            <h2>All salary slips</h2>
            <table className="table">
                <thead><tr><th>Month</th><th>Name</th><th>Net pay</th><th></th></tr></thead>
                <tbody>{payroll.map(r => <tr key={r._id}>
                    <td>{r.month}</td><td>{r.name}</td><td>{money(r.net)}</td>
                    <td><button onClick={() => setSlip(r)}>View slip</button></td>
                </tr>)}</tbody>
            </table>
        </section>
        {slip && <div className="overlay">
            <section className="panel">
                <small>HRMS · #{slip.employee.Empid}</small>
                <h2>Salary slip · {slip.month}</h2>
                <p>{slip.name} · {slip.designation}</p>
                <table className="table"><tbody>
                    <tr><td>Basic</td><td>{money(slip.basic)}</td></tr>
                    <tr><td>Allowances</td><td>{money(slip.allowance)}</td></tr>
                    <tr><td>Deductions</td><td>− {money(slip.deduction)}</td></tr>
                    <tr><th>Net pay</th><th>{money(slip.net)}</th></tr>
                </tbody></table>
                <button onClick={() => window.print()}>Print / Save PDF</button>
                <button className="light" onClick={() => setSlip(null)}>Close</button>
            </section>
        </div>}
    </>;
}
