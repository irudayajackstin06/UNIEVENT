import dotenv from 'dotenv';
dotenv.config();

const API = `http://localhost:${process.env.PORT||5000}/api`;

async function run() {
  try {
    const timestamp = Date.now();
    const email = `ci_test_${timestamp}@example.com`;
    const password = 'Password123!';

    console.log('Registering test admin:', email);
  let res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role: 'admin' })
    });
    const reg = await res.text();
    console.log('Register response:', res.status, reg);

    // Login
  res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const loginText = await res.text();
    console.log('Login response:', res.status, loginText);
    let token = null;
    try { token = JSON.parse(loginText)?.token; } catch(e) { console.error('Login parse error', e); }
    if (!token) {
      console.error('No token, aborting');
      return;
    }

    // Create event
    const payload = {
      title: 'CI Test Event',
      description: 'Created by automated test',
      date: '2025-12-01',
      time: '10:00',
      location: 'Test Hall',
      category: 'workshop',
      max_participants: 10,
      image: '',
      image_name: '',
      image_type: ''
    };

  res = await fetch(`${API}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    const createText = await res.text();
    console.log('Create event response:', res.status, createText);
  } catch (err) {
    console.error('Script error:', err);
  }
}

run();
