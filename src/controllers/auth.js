import { createUser, verifyCredentials } from '../models/users.js';

const renderRegister = (res, status = 200, error = null, values = {}) =>
    res.status(status).render('auth/register', { title: 'Register', error, values });

const renderLogin = (res, status = 200, error = null) =>
    res.status(status).render('auth/login', { title: 'Log In', error });

const isFilled = (value) => typeof value === 'string' && value.trim() !== '';

export const registerPage = (req, res) => renderRegister(res);
export const loginPage = (req, res) => renderLogin(res);

export const register = async (req, res, next) => {
    const { displayName, username, email, password } = req.body || {};

    if (![displayName, username, email, password].every(isFilled)) {
        return renderRegister(res, 400, 'All fields are required.', req.body);
    }
    if (password.length < 8) {
        return renderRegister(res, 400, 'Password must be at least 8 characters.', req.body);
    }

    try {
        await createUser({ displayName, username, email, password });
        return res.redirect('/login');
    } catch (error) {
        if (error.code === 11000) {
            return renderRegister(res, 409, 'That username or email is already registered.', req.body);
        }
        return next(error);
    }
};

export const login = async (req, res, next) => {
    const { username, password } = req.body || {};

    if (![username, password].every(isFilled)) {
        return renderLogin(res, 400, 'Username and password are required.');
    }

    try {
        const user = await verifyCredentials(username, password);
        if (!user) {
            return renderLogin(res, 401, 'Invalid username or password.');
        }

        return req.session.regenerate((error) => {
            if (error) return next(error);
            req.session.user = user;
            return req.session.save((saveError) => {
                if (saveError) return next(saveError);
                return res.redirect(user.role === 'admin' ? '/admin' : '/dashboard');
            });
        });
    } catch (error) {
        return next(error);
    }
};

export const logout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie('connect.sid');
        return res.redirect('/login');
    });
};
