const express = require('express');
const requireLogin = require('../middleware/auth');
const assignment = require('../controllers/assignment');

const router = express.Router();

router.use(requireLogin);
router.route('/')
    .get(assignment.list)
    .post(assignment.create);

router.route('/:id')
    .get(assignment.checkId, assignment.read)
    .put(assignment.checkId, assignment.update)
    .delete(assignment.checkId, assignment.remove);

module.exports = router;
