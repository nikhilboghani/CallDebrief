const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { getWorkspace, patchWorkspace, getMembers } = require('../controllers/workspaceController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.use(protect);

router.get('/', asyncHandler(getWorkspace));
router.patch('/', requireRole('admin'), asyncHandler(patchWorkspace));
router.get('/members', asyncHandler(getMembers));

module.exports = router;