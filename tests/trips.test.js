import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { getTripById, getAllTrips } from '../src/models/trips.js';

describe('trip Mongoose model', () => {
  test('returns all starter trips', async () => {
    const trips = await getAllTrips();

    expect(trips).toHaveLength(6);
    expect(trips).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'alpine-panorama',
          name: 'Alpine Panorama Express'
        })
      ])
    );
  });

  test('returns a trip by id', async () => {
    const trip = await getTripById('coastal-breeze');

    expect(trip).toEqual(
      expect.objectContaining({
        id: 'coastal-breeze',
        name: 'Coastal Breeze Line'
      })
    );
  });
});

describe('trip pages', () => {
  test('renders the trip list', async () => {
    const response = await request(app).get('/trips').expect(200);

    expect(response.text).toContain('Scenic Train Trips');
    expect(response.text).toContain('Alpine Panorama Express');
  });

  test('renders trip details', async () => {
    const response = await request(app).get('/trips/alpine-panorama').expect(200);

    expect(response.text).toContain('Alpine Panorama Express');
  });

  test('returns a 404 page for an unknown trip', async () => {
    const response = await request(app).get('/trips/unknown-trip').expect(404);

    expect(response.text).toContain('Page Not Found');
  });
});
