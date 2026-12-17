import React, { useState } from "react";
import axios from "axios";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const res = await axios.post("/auth/login", { email, password });
            sessionStorage.setItem("token", res.data.token);
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.error || "Unable to connect to server");
        }
    }

    return <main className="login">
        <form className="panel p-4 p-sm-5" onSubmit={handleSubmit}>
            <strong className="brand">HRMS</strong>
            <h1 className="mt-4">Staff sign in</h1>
            <p>Use the account provided by HR.</p>
            {error && <div className="alert alert-danger">{error}</div>}
            <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
            <button className="w-100 mt-3">Sign in →</button>
        </form>
    </main>;
}
