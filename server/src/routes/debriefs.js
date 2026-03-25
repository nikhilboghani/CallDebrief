const express = require('express');
const { protect } = require('../middleware/auth');
const { getDebriefByCallId, patchActionItem } = require('../controllers/debriefController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.use(protect);

router.get('/:callId', asyncHandler(getDebriefByCallId));
router.patch('/:callId/actionitems/:itemId', asyncHandler(patchActionItem));

module.exports = router;