import { getDb } from '../db/connect.js';
import { generateConfirmationCode } from '../includes/helpers.js';
import { getAllTicketClasses } from '../models/ticket-classes.js';
import {
    createBooking,
    getAllBookings as findAllBookings,
    getBookingById
} from '../models/bookings.js';

const bookingPage = async (req, res, next) => {
    try {
        const scheduleId = Number(req.params.scheduleId);
        const schedule = await getDb().collection('schedules').findOne({ id: scheduleId });

        if (!schedule) {
            return res.status(404).render('errors/404', { title: 'Schedule Not Found' });
        }

        const trip = await getDb().collection('trips').findOne({ id: schedule.tripId });
        if (!trip) {
            return res.status(404).render('errors/404', { title: 'Trip Not Found' });
        }

        const ticketClasses = await getAllTicketClasses();
        const ticketOptions = ticketClasses.map((ticketClass) => ({
            class: ticketClass.class,
            name: ticketClass.name,
            price: trip.distance * ticketClass.pricePerKm,
            amenities: ticketClass.amenities,
            description: ticketClass.description
        }));

        return res.render('trips/book', {
            title: 'Book Trip',
            schedule,
            ticketOptions
        });
    } catch (error) {
        return next(error);
    }
};

const processBookingRequest = async (req, res, next) => {
    try {
        const booking = await createBooking({
            id: generateConfirmationCode(),
            createdAt: new Date(),
            ...req.body
        });

        return res.redirect(`/trips/confirmation/${booking.id}`);
    } catch (error) {
        return next(error);
    }
};

const bookingConfirmationPage = async (req, res, next) => {
    try {
        const booking = await getBookingById(req.params.confirmationId);

        if (!booking) {
            return res.status(404).render('errors/404', { title: 'Booking Not Found' });
        }

        return res.render('trips/confirm', {
            title: 'Trip Confirmation',
            booking,
            confirmation: booking
        });
    } catch (error) {
        return next(error);
    }
};

const bookingsAdminPage = (req, res) => {
    res.render('bookings', { title: 'Bookings Administration' });
};

const getAllBookings = async (req, res) => {
    try {
        const bookings = await findAllBookings();
        return res.status(200).json({ bookings });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return res.status(500).json({ error: 'Failed to fetch bookings' });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const email = req.session.user.email.trim().toLowerCase();
        const allBookings = await findAllBookings();

        const bookings = allBookings
            .filter((booking) => Array.isArray(booking.passengers)
                && booking.passengers.some((passenger) => passenger.email?.toLowerCase() === email))
            .map(({ passengers = [], ...booking }) => {
                const matchingPassengers = passengers.filter(
                    (passenger) => passenger.email?.toLowerCase() === email
                );

                return {
                    ...booking,
                    passengerCount: passengers.length,
                    passengers: matchingPassengers.map(({ firstName, lastName }) => ({ firstName, lastName }))
                };
            });

        return res.status(200).json({ bookings });
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        return res.status(500).json({ error: 'Failed to fetch bookings' });
    }
};

export {
    bookingPage,
    processBookingRequest,
    bookingConfirmationPage,
    bookingsAdminPage,
    getAllBookings,
    getMyBookings
};