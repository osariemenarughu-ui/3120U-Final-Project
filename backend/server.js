// Import the Express application
let app = require('./config/app');

// Set the server port
let port = process.env.PORT || 3000;

// Start the server
app.listen(port, function() {
    console.log('Server running on port ' + port);
});