import railTripsRouter from './trips.js';
import { trainsPage } from './trains.js';
import apiRoutes from './api-routes.js';
import { Router } from 'express';
import apiRoutes from './api-routes.js';
import ejsRoutes from './ejs-routes.js';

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
router.use('/', ejsRoutes);

export default router;