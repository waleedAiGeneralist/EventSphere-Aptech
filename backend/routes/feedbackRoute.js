const express = require('express');
const { submitFeedback, getMyFeedback } = require('../controllers/feedbackController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, getMyFeedback);
router.post('/', verifyToken, submitFeedback);

module.exports = router;
