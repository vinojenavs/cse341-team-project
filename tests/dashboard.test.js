import bcrypt from 'bcrypt';
import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import Role from '../src/models/schemas/roles.js';
import User from '../src/models/schemas/users.js';
import { getDb } from '../src/db/connect.js';

const registerAndLogin = async (agent, account = {}) => {
  const credentials = {
    displayName: 'Mika Sato',
    username: 'mika',
    email: 'mika@example.com',
    password: 'secure-password',
    ...account
  };

  await agent.post('/register').type('form').send(credentials).expect(302);
  return agent.post('/login')
    .type('form')
    .send({ username: credentials.username, password: credentials.password });
};

describe('user dashboard', () => {
  test('requires login for the page and bookings API', async () => {
    const pageResponse = await request(app).get('/dashboard');
    const apiResponse = await request(app).get('/api/bookings/mine');

    expect(pageResponse.status).toBe(302);
    expect(pageResponse.headers.location).toBe('/login');
    expect(apiResponse.status).toBe(401);
    expect(apiResponse.body).toEqual({ error: 'Authentication required' });
  });

  test('shows user navigation and only bookings containing their email', async () => {
    const agent = request.agent(app);
    const loginResponse = await registerAndLogin(agent);
    expect(loginResponse.status).toBe(302);
    expect(loginResponse.headers.location).toBe('/dashboard');

    await getDb().collection('bookings').insertMany([
      {
        id: 'matching-booking',
        createdAt: '2026-10-10T12:00:00.000Z',
        selectedDay: 'Saturday',
        ticketClass: 'standard',
        passengers: [
          { firstName: 'Mika', lastName: 'Sato', email: 'MIKA@example.com' },
          { firstName: 'Ren', lastName: 'Ito', email: 'ren@example.com' }
        ]
      },
      {
        id: 'other-booking',
        createdAt: '2026-10-11T12:00:00.000Z',
        passengers: [{ firstName: 'Aoi', lastName: 'Tanaka', email: 'aoi@example.com' }]
      }
    ]);

    const dashboardResponse = await agent.get('/dashboard').expect(200);
    expect(dashboardResponse.text).toContain('Welcome, Mika Sato');
    expect(dashboardResponse.text).toContain('href="/dashboard">Dashboard</a>');
    expect(dashboardResponse.text).toContain('action="/logout"');
    expect(dashboardResponse.text).not.toContain('href="/login">Log In</a>');
    expect(dashboardResponse.text).not.toContain('href="/register">Register</a>');

    const bookingsResponse = await agent.get('/api/bookings/mine').expect(200);
    expect(bookingsResponse.body.bookings).toEqual([
      expect.objectContaining({
        id: 'matching-booking',
        passengerCount: 2,
        passengers: [{ firstName: 'Mika', lastName: 'Sato' }]
      })
    ]);
  });

  test('redirects admin accounts to the admin dashboard after login', async () => {
    const adminRole = await Role.findOne({ name: 'admin' });
    await User.create({
      displayName: 'Site Admin',
      username: 'site-admin',
      email: 'admin@example.com',
      passwordHash: await bcrypt.hash('secure-password', 10),
      role: adminRole._id
    });

    const response = await request(app)
      .post('/login')
      .type('form')
      .send({ username: 'site-admin', password: 'secure-password' });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/admin');
  });
});