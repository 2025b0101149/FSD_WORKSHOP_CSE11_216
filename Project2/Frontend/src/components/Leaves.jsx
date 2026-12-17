import React, { useState } from "react";
import axios from "axios";
import { showError, today } from "../api";

export default function Leaves({ user, admin, leaves, loadData }) {
    const [type, setType] = useState("Casual");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [reason, setReason] = useState("");
    const balance = leaves.balance;

    async function apply(e) {
        e.preventDefault();
        try {
            await axios.post("/leaves", { type, from, to, reason });
            setReason("");
            setFrom("");
            setTo("");
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    async function decide(id, status) {
        try {
            await axios.put("/leaves/" + id + "/status", { status });
            loadData();
        } catch (error) {
            showError(error);
        }
    }

    return <>
        <h1>Leave requests</h1>
        {!admin && <form className="panel" onSubmit={apply}>
            <h2>Available days · {today().slice(0, 4)}</h2>
            <p>Casual {balance.Casual} · Sick {balance.Sick} · Earned {balance.Earned} (pending days reserved)</p>
            <div className="fields">
                <label>Type<select value={type} onChange={e => setType(e.target.value)}>
                    <option>Casual</option><option>Sick</option><option>Earned</option>
                </select></label>
                <label>From<input required type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
                <label>To<input required type="date" min={from} value={to} onChange={e => setTo(e.target.value)} /></label>
                <label>Reason<input required maxLength="300" value={reason} onChange={e => setReason(e.target.value)} /></label>
            </div>
            <button>Apply for leave</button>
        </form>}
        <section className="panel table-responsive">
            <h2>History</h2>
            {!leaves.records.length && <p>No requests yet.</p>}
            <table className="table">
                <thead><tr><th>Name</th><th>Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Status</th><th></th></tr></thead>
                <tbody>{leaves.records.map(r => <tr key={r._id}>
                    <td>{r.employee.Name}</td><td>{r.type}</td><td>{r.from} – {r.to}</td><td>{r.days}</td>
                    <td>{r.reason}</td><td>{r.status}</td>
                    <td>{r.status === "Pending" && (admin || (user.role === "Manager" && user.employee._id !== r.employee._id)) &&
                        <><button onClick={() => decide(r._id, "Approved")}>Approve</button>
                        <button className="danger" onClick={() => decide(r._id, "Rejected")}>Reject</button></>}
                    </td>
                </tr>)}</tbody>
            </table>
        </section>
    </>;
}
