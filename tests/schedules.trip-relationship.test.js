import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { getDb } from '../src/db/connect.js';

describe('GET /api/trips/:id/schedules', () => {
  test('returns only the schedules that belong to the requested trip', async () => {
    const response = await request(app).get('/api/trips/alpine-panorama/schedules');

    expect(response.status).toBe(200);
    expect(response.body.schedules).toHaveLength(2);
    expect(response.body.schedules.map((item) => item.id)).toEqual([1, 2]);
    expect(response.body.schedules.every((item) => item.tripId === 'alpine-panorama')).toBe(true);
  });

  test('returns the important schedule fields', async () => {
    const response = await request(app).get('/api/trips/alpine-panorama/schedules');
    const first = response.body.schedules[0];

    expect(first).toEqual(
      expect.objectContaining({
        id: 1,
        tripId: 'alpine-panorama',
        departureTime: '08:30',
        arrivalTime: '13:00',
        status: true
      })
    );
    expect(first.daysOfWeek).toContain('monday');
  });

  test('does not return schedules from other trips', async () => {
    const response = await request(app).get('/api/trips/alpine-panorama/schedules');
    const ids = response.body.schedules.map((item) => item.id);

    expect(ids).not.toContain(3);
    expect(ids).not.toContain(5);
  });

  test('leaves out inactive schedules', async () => {
    const response = await request(app).get('/api/trips/coastal-breeze/schedules');

    expect(response.status).toBe(200);
    expect(response.body.schedules.map((item) => item.id)).toEqual([3]);
  });

  test('returns an empty list for a trip that does not exist', async () => {
    const response = await request(app).get('/api/trips/no-such-trip/schedules');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ schedules: [] });
  });

  test('accepts a valid month filter', async () => {
    const response = await request(app).get('/api/trips/alpine-panorama/schedules?month=6');

    expect(response.status).toBe(200);
    expect(response.body.schedules.map((item) => item.id)).toEqual([1, 2]);
  });

  test.each(['0', '13', 'abc'])('returns 400 for the invalid month %s', async (month) => {
    const response = await request(app).get(`/api/trips/alpine-panorama/schedules?month=${month}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Month must be a number between 1 and 12' });
  });
});

describe('schedule and trip relationship in the database', () => {
  test('every seeded schedule references an existing trip', async () => {
    const db = getDb();
    const schedules = await db.collection('schedules').find({}).toArray();
    const trips = await db.collection('trips').find({}).toArray();
    const tripIds = trips.map((trip) => trip.id);

    expect(schedules.length).toBeGreaterThan(0);
    for (const schedule of schedules) {
      expect(tripIds).toContain(schedule.tripId);
    }
  });

  test('a known schedule references the correct trip', async () => {
    const db = getDb();
    const schedule = await db.collection('schedules').findOne({ id: 3 });
    const trip = await db.collection('trips').findOne({ id: schedule.tripId });

    expect(schedule.tripId).toBe('coastal-breeze');
    expect(trip.name).toBe('Coastal Breeze Line');
  });
});