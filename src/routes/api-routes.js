// src/routes/api-routes.js
import { Router } from 'express';
import { getAllTicketClasses, getTicketClassesForDay } from '../controllers/ticket-classes.js';
import { getTrainList } from '../controllers/trains.js';

const router = Router();

/**
- @openapi
- /api/ticket-classes:
-   get:
-     summary: Get ticket classes, optionally only those available on one day
-     tags:
-       - Ticket Classes
-     parameters:
-       - in: query
-         name: day
-         required: false
-         schema:
-           type: string
-           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
-         description: When given, only ticket classes available on this day are returned.
-     responses:
-       200:
-         description: A list of ticket classes (standard, premium, first), cheapest first
-         content:
-           application/json:
-             example:
-               - class: first
-                 name: First Class
-                 pricePerKm: 250
-                 amenities: [Private compartment, Multi-course meal]
-                 description: Ultimate luxury with private seating and full dining service
-                 availableDays: [friday, saturday, sunday]
-       400:
-         description: The day value is not a valid day name
-       500:
-         description: Failed to fetch ticket classes
 */
router.get('/ticket-classes', (req, res) => {
  if (req.query.day !== undefined) {
    return getTicketClassesForDay(req, res);
  }

  return getAllTicketClasses(req, res);
});

/**
- @openapi
- /api/trains:
-   get:
-     summary: Get one page of trains with search, filtering, and sorting
-     tags:
-       - Trains
-     parameters:
-       - in: query
-         name: q
-         required: false
-         schema:
-           type: string
-         description: Case-insensitive keyword search across name, operator, description, and bestFor.
-       - in: query
-         name: type
-         required: false
-         schema:
-           type: string
-         description: Exact case-insensitive filter on train type.
-       - in: query
-         name: powerSource
-         required: false
-         schema:
-           type: string
-         description: Exact case-insensitive filter on powerSource.
-       - in: query
-         name: sort
-         required: false
-         schema:
-           type: string
-           enum: [name, -name, maxSpeedKmh, -maxSpeedKmh, capacity, -capacity, type, powerSource]
-           default: name
-         description: Sort field and direction (prefix with '-' for descending).
-       - in: query
-         name: page
-         required: false
-         schema:
-           type: integer
-           minimum: 1
-           default: 1
-         description: The page number to return.
-       - in: query
-         name: limit
-         required: false
-         schema:
-           type: integer
-           minimum: 1
-           maximum: 50
-           default: 10
-         description: How many trains to return on each page.
-     responses:
-       200:
-         description: A page of trains and details about the query. A page past the last page returns an empty list.
-         content:
-           application/json:
-             example:
-               trains:
-                 - id: kiha-261
-                   name: KiHa 261 North Scenic
-                   operator: JR Hokkaido
-                   type: Diesel Limited Express
-                   maxSpeedKmh: 120
-                   capacity: 290
-                   powerSource: Diesel
-               meta:
-                 page: 1
-                 limit: 10
-                 total: 4
-                 totalPages: 1
-                 hasPreviousPage: false
-                 hasNextPage: false
-                 sort: name
-                 filters: {}
-       400:
-         description: One or more query parameters (page, limit, sort, q, type, powerSource) are invalid
-         content:
-           application/json:
-             example:
-               error: limit must be a whole number from 1 to 50.
-       500:
-         description: Failed to fetch trains
 */
router.get('/trains', getTrainList);

export default router;