import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { getDb } from '../src/db/connect.js';

describe('GET /api/trains', () => {
  test('returns a successful JSON response', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toHaveProperty('trains');
    expect(response.body.trains).toBeInstanceOf(Array);
  });

  test('returns the trains from the starter data', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.trains).toHaveLength(4);
    expect(response.body.trains).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'series-e353',
          name: 'Series E353 Limited Express',
          powerSource: 'Electric'
        })
      ])
    );
  });

  test('returns a train added to the test database', async () => {
    await getDb().collection('trains').insertOne({
      id: 'test-express',
      name: 'Test Express',
      operator: 'Test Railway'
    });

    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.trains).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'test-express',
          name: 'Test Express'
        })
      ])
    );
  });
});

describe('GET /api/trains pagination', () => {
  test('returns the trains with pagination details using the defaults', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({
      page: 1,
      limit: 10,
      total: 4,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
      sort: 'name',
      filters: {}
    });
  });

  test('returns the first page sorted by name', async () => {
    const response = await request(app).get('/api/trains?page=1&limit=2');

    expect(response.status).toBe(200);
    expect(response.body.trains.map((train) => train.name)).toEqual([
      'C11 Heritage Steam Set',
      'KiHa 261 North Scenic'
    ]);
    expect(response.body.meta).toMatchObject({
      page: 1,
      limit: 2,
      total: 4,
      totalPages: 2,
      hasPreviousPage: false,
      hasNextPage: true
    });
  });

  test('returns the second page', async () => {
    const response = await request(app).get('/api/trains?page=2&limit=2');

    expect(response.status).toBe(200);
    expect(response.body.trains.map((train) => train.name)).toEqual([
      'Series 287 Coastal Arrow',
      'Series E353 Limited Express'
    ]);
    expect(response.body.meta).toMatchObject({
      page: 2,
      hasPreviousPage: true,
      hasNextPage: false
    });
  });

  test('returns an empty list for a page after the last page', async () => {
    const response = await request(app).get('/api/trains?page=99&limit=2');

    expect(response.status).toBe(200);
    expect(response.body.trains).toEqual([]);
    expect(response.body.meta).toMatchObject({ page: 99, total: 4, totalPages: 2 });
  });

  test.each([
    'page=0',
    'page=-1',
    'page=abc',
    'page=1.5',
    'page=1&page=2',
    'limit=0',
    'limit=51',
    'limit=abc',
    'limit=2.5'
  ])('rejects the invalid query %s with a 400', async (query) => {
    const response = await request(app).get(`/api/trains?${query}`);

    expect(response.status).toBe(400);
    expect(typeof response.body.error).toBe('string');
  });
});
