const express = require('express');
const router = express.Router();
const { getBugs, createBug, updateBug, verifyBug, deleteBug, getAuditLogs } = require('../controllers/bugController');
const { validateBug } = require('../middleware/validationMiddleware');
router.route('/').get(getBugs).post(validateBug, createBug);
router.route('/:id').put(updateBug).delete(deleteBug);
router.put('/:id/verify', verifyBug);
router.get('/audit', getAuditLogs);
module.exports = router;
