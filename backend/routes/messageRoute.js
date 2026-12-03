const express = require('express');
const { getContacts, getMessages, sendMessage, markAsRead } = require('../controllers/messageController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/contacts', verifyToken, getContacts);
router.get('/', verifyToken, getMessages);
router.post('/', verifyToken, sendMessage);
router.put('/:id/read', verifyToken, markAsRead);

module.exports = router;
