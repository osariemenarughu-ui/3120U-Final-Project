const mongoose = require('mongoose');

// Match the fields and choices already used by the TrackIt forms.
const assignmentSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    dueDate: { type: String, required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
    status: {
        type: String,
        enum: ['Not Started', 'In Progress', 'Completed'],
        default: 'Not Started'
    },
    description: { type: String, trim: true, default: '' }
}, { collection: 'assignments' });

module.exports = mongoose.model('Assignment', assignmentSchema);
