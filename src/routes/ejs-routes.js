import { Router } from 'express';
import { requirePageLogin, requirePageRole } from '../middleware/auth.js';
import {
    login,
    loginPage,
    logout,
    register,
    registerPage
} from '../controllers/auth.js';
import {
    aboutPage,
    adminDashboardPage,
    dashboardPage,
    homePage,
    testErrorPage,
    trainsPage,
    tripDetailsPage,
    tripListPage
} from '../controllers/pages.js';
import {
    bookingPage,
    processBookingRequest,
    bookingConfirmationPage,
    bookingsAdminPage
} from '../controllers/bookings.js';

const router = Router();

router.get('/register', registerPage);
router.post('/register', register);
router.get('/login', loginPage);
router.post('/login', login);
router.post('/logout', logout);

router.get('/dashboard', requirePageLogin(), dashboardPage);
router.get('/admin', requirePageRole('admin'), adminDashboardPage);
router.get('/bookings-admin', requirePageRole('admin'), bookingsAdminPage);

router.get('/', homePage);
router.get('/about', aboutPage);
router.get('/trains', trainsPage);

router.get('/trips', tripListPage);
router.get('/trips/booking/:scheduleId', bookingPage);
router.post('/trips/book', processBookingRequest);
router.get('/trips/confirmation/:confirmationId', bookingConfirmationPage);
router.get('/trips/:tripId', tripDetailsPage);

router.get('/500', testErrorPage);

export default router;