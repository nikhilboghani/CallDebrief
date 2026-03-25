const express = require('express');
const { protect } = require('../middleware/auth');
const { exportPdf, exportSlack } = require('../controllers/exportController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.use(protect);

router.get('/:callId/pdf', asyncHandler(exportPdf));
router.post('/:callId/slack', asyncHandler(exportSlack));

module.exports = router;