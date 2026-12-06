let mongoose = require('mongoose');

// Defines the information stored for each user
let userModel = mongoose.Schema({

    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    displayName: {
        type: String,
        required: true
    }

}, {
    collection: 'users'
});

// Exports the User model
module.exports = mongoose.model('User', userModel);