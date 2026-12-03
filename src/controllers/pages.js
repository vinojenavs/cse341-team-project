import { getDb } from '../db/connect.js';

export const homePage = (req, res) => res.render('home', { title: 'Kizuna Rail' });
export const aboutPage = (req, res) => res.render('about', { title: 'About' });

export const trainsPage = (req, res) => res.render('trains', { title: 'Trains' });

export const tripListPage = async (req, res, next) => {
    try {
        const db = getDb();
        const [regions, trips, seasons] = await Promise.all([
            db.collection('trips').distinct('region'),
            db.collection('trips').find({}).toArray(),
            db.collection('trips').distinct('bestSeason')
        ]);
        return res.render('trips/list', { title: 'Scenic Train Trips', regions, trips, seasons });
    } catch (error) {
        return next(error);
    }
};

export const tripDetailsPage = async (req, res, next) => {
    try {
        const details = await getDb().collection('trips').findOne({ id: req.params.tripId });
        if (!details) return res.status(404).render('errors/404', { title: 'Trip Not Found' });
        return res.render('trips/details', { title: 'Trip Details', details });
    } catch (error) {
        return next(error);
    }
};

export const dashboardPage = (req, res) => res.render('dashboard', { title: 'Your Dashboard' });
export const adminDashboardPage = (req, res) => res.render('admin/dashboard', { title: 'Admin Dashboard' });

export const testErrorPage = (req, res, next) => {
    const err = new Error('This is a test error so you can see what it looks like.');
    err.status = 500;
    next(err);
};
