const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// In-memory backend credential store
const registeredUsers = [
  { email: 'admin@example.com', password: 'password123' },
  { email: 'user@example.com', password: 'secret456' }
];

// In-memory table records
let records = [
  { id: 1, email: 'john.doe@example.com' },
  { id: 2, email: 'sarah.connor@example.com' },
  { id: 3, email: 'bruce.wayne@example.com' }
];

// Login endpoint
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.'
    });
  }

  const user = registeredUsers.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );

  if (user) {
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: { email: user.email }
    });
  } else {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }
});

// Fetch records
app.get('/records', (req, res) => {
  res.json({ success: true, records });
});

// Add record
app.post('/records', (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email is required.' });
  }

  const newRecord = {
    id: records.length ? Math.max(...records.map((r) => r.id)) + 1 : 1,
    email: email.trim().toLowerCase()
  };

  records.push(newRecord);
  res.status(201).json({ success: true, record: newRecord });
});

// Delete record
app.delete('/records/:id', (req, res) => {
  const recordId = parseInt(req.params.id, 10);
  const initialLength = records.length;
  records = records.filter((r) => r.id !== recordId);

  if (records.length < initialLength) {
    res.json({ success: true, message: 'Record deleted.' });
  } else {
    res.status(404).json({ success: false, message: 'Record not found.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});