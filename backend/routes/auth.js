let express = require('express');
let router = express.Router();
let User = require('../models/user');
let bcrypt = require('bcryptjs');
let requireLogin = require('../middleware/auth');

// Register a new user
router.post('/register', async function(req, res, next) {

    try {

        let { username, password, email, displayName } = req.body;

        // Validate registration information
        if (![username, password, email, displayName].every(
            value => typeof value === 'string' && value.trim()
        )) {
            return res.status(400).json({
                message: 'Please complete all fields'
            });
        }

        if (password.length < 8 || bcrypt.truncates(password)) {
            return res.status(400).json({
                message: 'Invalid password length'
            });
        }

        // Check if the user already exists
        let existingUser = await User.findOne({
            $or: [
                { username: username.trim() },
                { email: email.trim().toLowerCase() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        // Hash the password and create the user
        // Reference: https://github.com/dcodeIO/bcrypt.js
        let hashedPassword = await bcrypt.hash(password, 12);

        let newUser = new User({
            username: username,
            password: hashedPassword,
            email: email,
            displayName: displayName
        });

        await newUser.save();

        res.status(201).json({
            message: 'Registration successful'
        });

    } catch (err) {

        if (err.code === 11000) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        next(err);
    }

});

// Login an existing user
router.post('/login', async function(req, res, next) {

    try {

        let { username, password } = req.body;

        if (typeof username !== 'string' ||
            typeof password !== 'string' ||
            bcrypt.truncates(password)) {
            return res.status(400).json({
                message: 'Invalid login information'
            });
        }

        // Find the user and verify the password
        let user = await User.findOne({
            username: username.trim()
        });

        // Reference: https://github.com/dcodeIO/bcrypt.js
        if (!user || !(await bcrypt.compare(password, user.password))) {

            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        // Create a new login session
        // Reference: https://expressjs.com/en/resources/middleware/session/
        req.session.regenerate(function(err) {

            if (err) return next(err);

            req.session.user = {
                id: user._id.toString(),
                username: user.username,
                displayName: user.displayName
            };

            req.session.save(function(err) {

                if (err) return next(err);

                res.json({
                    message: 'Login successful',
                    user: req.session.user
                });

            });

        });

    } catch (err) {
        next(err);
    }

});

// Returns information about the logged-in user
router.get('/user', function(req, res) {

    res.json({
        user: req.session.user || null
    });

});

// Logout and remove the session
router.post('/logout', function(req, res, next) {

    req.session.destroy(function(err) {

        if (err) return next(err);

        res.clearCookie('trackit.sid');

        res.json({
            message: 'Logout successful'
        });

    });

});

// Tests the authentication middleware
router.get('/protected', requireLogin, function(req, res) {

    res.json({
        message: 'Access granted'
    });

});

module.exports = router;