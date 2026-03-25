const express = require('express');
const {
  createCall,
  getCalls,
  getCallById,
  deleteCall,
  processCall
} = require('../controllers/callController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.use(protect);

router.post('/', upload.single('audio'), asyncHandler(createCall));
router.get('/', asyncHandler(getCalls));
router.get('/:id', asyncHandler(getCallById));
router.delete('/:id', asyncHandler(deleteCall));
router.post('/:id/process', asyncHandler(processCall));

module.exports = router;