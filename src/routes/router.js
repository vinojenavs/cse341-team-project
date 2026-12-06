import railTripsRouter from './trips.js';
import { trainsPage } from './trains.js';
import apiRoutes from './api-routes.js';
import { Router } from 'express';
import { homePage, aboutPage, testErrorPage } from './index.js';

import { login, loginPage, logout, register, registerPage } from './auth.js';
import { adminDashboardPage } from './admin.js';
import { requireApiLogin, requirePageRole } from '../middleware/auth.js';

const router = Router();

// Authentication
router.get('/register', registerPage);
router.post('/register', register);
router.get('/login', loginPage);
router.post('/login', login);
router.post('/logout', logout);

// Current user
router.get('/api/me', requireApiLogin(), (req, res) => {
    return res.json({ user: req.session.user });
});

// Admin
router.get('/admin', requirePageRole('admin'), adminDashboardPage);

// Home page
router.get('/', homePage);

// About page
router.get('/about', aboutPage);

// Trains page
router.get('/trains', trainsPage);

// JSON API routes (trains, ticket classes, ...)
router.use('/api', apiRoutes);

// Rail trips
router.use('/trips', railTripsRouter);

// Test 500 error page
router.get('/500', testErrorPage);

export default router;