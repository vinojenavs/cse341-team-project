// src/routes/api-routes.js
import { Router } from 'express';
import { getAllTicketClasses, getTicketClassesForDay } from '../controllers/ticket-classes.js';
import { getMyBookings, getAllBookings } from '../controllers/bookings.js';
import { getSchedulesForTrip, getSchedulesForTripAndMonth } from '../controllers/schedules.js';
import { getAllTrains } from '../controllers/trains.js';
import { requireApiLogin, requireApiRole } from '../middleware/auth.js';
import { getTrainList } from '../controllers/trains.js';

const router = Router();

/**
 * @openapi
 * /api/me:
 *   get:
 *     summary: Get current user information
 *     tags:
 *       - User
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: Current user information
 *       401:
 *         description: Authentication required
 */
router.get('/me', requireApiLogin(), (req, res) => res.json({ user: req.session.user }));

 /**
 * @openapi
 * /api/trains:
 *   get:
 *     summary: Get all trains
 *     tags:
 *       - Trains
 *     responses:
 *       200:
 *         description: A list of trains
 *       500:
 *         description: Failed to fetch trains
 */
router.get('/trains', getAllTrains);

/**
 * @openapi
 * /api/bookings/mine:
 *   get:
 *     summary: Get my bookings
 *     tags:
 *       - Bookings
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: A list of my bookings
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Failed to fetch bookings
 */
router.get('/bookings/mine', requireApiLogin(), getMyBookings);

/**
 * @openapi
 * /api/bookings:
 *   get:
 *     summary: Get all bookings
 *     tags:
 *       - Bookings
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: A list of bookings
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin role required
 *       500:
 *         description: Failed to fetch bookings
 */
router.get('/bookings', requireApiRole('admin'), getAllBookings);

/**
 * @openapi
 * /api/ticket-classes:
 *   get:
 *     summary: Get ticket classes, optionally only those available on one day
 *     tags:
 *       - Ticket Classes
 *     parameters:
 *       - in: query
 *         name: day
 *         required: false
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *         description: When given, only ticket classes available on this day are returned.
 *     responses:
 *       200:
 *         description: A list of ticket classes (standard, premium, first), cheapest first
 *         content:
 *           application/json:
 *             example:
 *               - class: first
 *                 name: First Class
 *                 pricePerKm: 250
 *                 amenities: [Private compartment, Multi-course meal]
 *                 description: Ultimate luxury with private seating and full dining service
 *                 availableDays: [friday, saturday, sunday]
 *       400:
 *         description: The day value is not a valid day name
 *       500:
 *         description: Failed to fetch ticket classes
 */
router.get('/ticket-classes', (req, res) => {
  if (req.query.day !== undefined) {
    return getTicketClassesForDay(req, res);
  }

  return getAllTicketClasses(req, res);
});

/**
 * @openapi
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Get the schedules for a trip
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *     responses:
 *       200:
 *         description: Schedules for the trip
 *       400:
 *         description: Invalid month
 *       500:
 *         description: Failed to fetch schedules
 */
router.get('/trips/:id/schedules', (req, res) => {
  if (req.query.month !== undefined) {
    return getSchedulesForTripAndMonth(req, res);
  }

  return getSchedulesForTrip(req, res);
});

/**
 * @openapi
 * /api/trains:
 *   get:
 *     summary: Get one page of trains, sorted by name
 *     tags:
 *       - Trains
 *     parameters:
 *       - in: query
 *         name: page
 *           default: 1
 *           description: The page number to return.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: How many trains to return on each page.
 *     responses:
 *       200:
 *         description: A page of trains and details about the query. A page past the last page returns an empty list.
 *         content:
 *           application/json:
 *             example:
 *               trains:
 *                 - id: kiha-261
 *                   name: KiHa 261 North Scenic
 *                   operator: JR Hokkaido
 *                   type: Diesel Limited Express
 *                   maxSpeedKmh: 120
 *                   capacity: 290
 *                   powerSource: Diesel
 *               meta:
 *                 page: 1
 *                 limit: 10
 *                 total: 4
 *                 totalPages: 1
 *                 hasPreviousPage: false
 *                 hasNextPage: false
 *                 sort: name
 *                 filters: {}
 *       400:
 *         description: The page or limit value is not valid
 *         content:
 *           application/json:
 *             example:
 *               error: limit must be a whole number from 1 to 50.
 *       500:
 *         description: Failed to fetch trains
 */
router.get('/trains', getTrainList);

export default router;
