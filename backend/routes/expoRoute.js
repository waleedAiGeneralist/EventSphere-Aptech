const express = require('express');
const {
    getExpos,
    getExpoById,
    createExpo,
    updateExpo,
    deleteExpo,
    createBooth
} = require('../controllers/expoController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, getExpos);
router.get('/:id', verifyToken, getExpoById);
router.post('/', verifyToken, isAdmin, createExpo);
router.put('/:id', verifyToken, isAdmin, updateExpo);
router.delete('/:id', verifyToken, isAdmin, deleteExpo);
router.post('/:id/booths', verifyToken, isAdmin, createBooth);

module.exports = router;
