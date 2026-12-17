import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [records, setRecords] = useState([]);
  const [newEmail, setNewEmail] = useState('');
  const [tableError, setTableError] = useState('');

  // Explicit const login implementation
  const login = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCurrentUser(data.user);
        setEmailInput('');
        setPasswordInput('');
      } else {
        setAuthError(data.message || 'Invalid credentials.');
      }
    } catch (err) {
      setAuthError('Cannot reach the backend server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/records`);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchRecords();
    }
  }, [currentUser]);

  const addRecord = async (e) => {
    e.preventDefault();
    setTableError('');

    if (!newEmail.trim()) {
      setTableError('Please enter an email.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail.trim() })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setRecords((prev) => [...prev, data.record]);
        setNewEmail('');
      } else {
        setTableError(data.message || 'Failed to add record.');
      }
    } catch (err) {
      setTableError('Server connection error.');
    }
  };

  const deleteRecord = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/records/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecords((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      alert('Could not delete record.');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setRecords([]);
    setAuthError('');
  };

  return (
    <div className="container">
      {!currentUser ? (
        <div className="card auth-card">
          <h2>Login</h2>
          <p className="subtitle">Sign in to access your dashboard</p>

          <form onSubmit={login}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                required
                placeholder="password123"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
            </div>

            {authError && <div className="error-banner">{authError}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="demo-credentials">
            <strong>Registered Backend Users:</strong>
            <div>admin@example.com / password123</div>
            <div>user@example.com / secret456</div>
          </div>
        </div>
      ) : (
        <div className="card dashboard-card">
          <div className="dashboard-header">
            <div>
              <h2>Dashboard</h2>
              <span className="user-badge">User: {currentUser.email}</span>
            </div>
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </div>

          <form onSubmit={addRecord} className="add-row-form">
            <input
              type="email"
              placeholder="Enter new email..."
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </form>

          {tableError && <p className="error-text">{tableError}</p>}

          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Serial No</th>
                <th>Email</th>
                <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', color: '#888' }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                records.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.email}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteRecord(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}