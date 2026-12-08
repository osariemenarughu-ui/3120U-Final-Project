const mongoose = require('mongoose');
const Assignment = require('../models/assignment');

const fields = ['title', 'course', 'dueDate', 'priority', 'status', 'description'];

function assignmentFields(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return null;
    }

    const values = {};
    for (const field of fields) {
        if (!Object.hasOwn(body, field)) continue;
        if (typeof body[field] !== 'string') return null;
        values[field] = body[field].trim();
    }

    // Keep the date calendar based so it matches the HTML date field across time zones.
    const date = new Date(`${values.dueDate}T00:00:00Z`);
    if (!values.title || !values.course || !/^\d{4}-\d{2}-\d{2}$/.test(values.dueDate) ||
        Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== values.dueDate) {
        return null;
    }

    return values;
}

function missingAssignment(res) {
    return res.status(404).json({ message: 'Assignment not found' });
}

function assignmentQuery(req) {
    return { _id: req.params.id, owner: req.session.user.id };
}

function validationError(res, error) {
    return res.status(400).json({ message: error.message });
}

exports.checkId = function(req, res, next) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: 'Invalid assignment ID' });
    }
    next();
};

exports.list = async function(req, res) {
    const assignments = await Assignment.find({ owner: req.session.user.id });
    res.json(assignments);
};

exports.read = async function(req, res) {
    const assignment = await Assignment.findOne(assignmentQuery(req));
    if (!assignment) return missingAssignment(res);
    res.json(assignment);
};

exports.create = async function(req, res, next) {
    const values = assignmentFields(req.body);
    if (!values) {
        return res.status(400).json({ message: 'Provide a title, course, valid due date, and text values for any optional fields' });
    }

    try {
        const assignment = await Assignment.create({ ...values, owner: req.session.user.id });
        res.location(`/api/assignments/${assignment.id}`).status(201).json(assignment);
    } catch (error) {
        if (error.name === 'ValidationError') return validationError(res, error);
        next(error);
    }
};

exports.update = async function(req, res, next) {
    const values = assignmentFields(req.body);
    if (!values) {
        return res.status(400).json({ message: 'Provide a title, course, valid due date, and text values for any optional fields' });
    }

    // Check ownership in the update itself so a different account cannot change this record.
    try {
        const assignment = await Assignment.findOneAndUpdate(
            assignmentQuery(req),
            { $set: values },
            { returnDocument: 'after', runValidators: true }
        );
        if (!assignment) return missingAssignment(res);
        res.json(assignment);
    } catch (error) {
        if (error.name === 'ValidationError') return validationError(res, error);
        next(error);
    }
};

exports.remove = async function(req, res) {
    const assignment = await Assignment.findOneAndDelete(assignmentQuery(req));
    if (!assignment) return missingAssignment(res);
    res.status(204).end();
};
