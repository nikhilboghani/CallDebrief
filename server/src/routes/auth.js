const express = require('express');
const { register, login, me, invite } = require('../controllers/authController');
const { protect, requireRole } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(login));
router.get('/me', protect, asyncHandler(me));
router.post('/invite', protect, requireRole('admin'), asyncHandler(invite));

module.exports = router;