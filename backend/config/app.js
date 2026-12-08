// Import required packages
let express = require('express');
let mongoose = require('mongoose');
let DB = require('./db');
let session = require('express-session');
let MongoStore = require('connect-mongo');

let authRouter = require('../routes/auth');
let assignmentRouter = require('../routes/assignments');

let app = express();

const production = process.env.NODE_ENV === 'production';

// Check environment configuration
if (!DB.URI || !process.env.SESSION_SECRET) {
    throw new Error('Missing environment variables');
}

// Connect to MongoDB Atlas
mongoose.connect(DB.URI);

let mongoDB = mongoose.connection;

mongoDB.on('error',
    console.error.bind(console, 'Connection Error'));

mongoDB.once('open', function() {
    console.log('Connected to MongoDB Atlas');
});

// Process incoming request data
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configure cloud proxy
if (production) {
    app.set('trust proxy', 1);
}

// Configure user sessions
// Reference: https://expressjs.com/en/resources/middleware/session/
app.use(session({

    name: 'trackit.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: DB.URI,
        collectionName: 'sessions'
    }),

    cookie: {
        httpOnly: true,
        secure: production,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }

}));

// Require JSON for API requests that send data in the body.
app.use('/api', function(req, res, next) {

    if (['POST', 'PUT', 'PATCH'].includes(req.method)
        && !req.is('application/json')) {

        return res.status(415).json({
            message: 'JSON content type required'
        });
    }

    next();
});

// Test the backend
app.get('/', function(req, res) {
    res.send('TrackIt Backend is Running');
});

// Connect authentication routes
app.use('/api/auth', authRouter);
app.use('/api/assignments', assignmentRouter);

// Handle missing pages
app.use(function(req, res) {

    res.status(404).json({
        message: 'Page not found'
    });

});

// Handle server errors
app.use(function(err, req, res, next) {

    console.error(err.name);

    res.status(500).json({
        message: 'Server error'
    });

});

module.exports = app;
