const express = require('express');
const {
    getMyProfile,
    upsertMyProfile,
    applyForExpo,
    getMyApplications,
    withdrawApplication,
    reserveBooth,
    releaseBooth,
    getMyBooths,
    updateBoothDetails,
    getNeighboringExhibitors,
    getAllApplications,
    updateApplicationStatus
} = require('../controllers/exhibitorController');
const { verifyToken, isAdmin, isExhibitor } = require('../middleware/authMiddleware');

const router = express.Router();

// Exhibitor Profile Management
router.get('/profile', verifyToken, isExhibitor, getMyProfile);
router.put('/profile', verifyToken, isExhibitor, upsertMyProfile);

// Exhibitor Expo Applications
router.post('/applications', verifyToken, isExhibitor, applyForExpo);
router.get('/applications', verifyToken, isExhibitor, getMyApplications);
router.delete('/applications/:id', verifyToken, isExhibitor, withdrawApplication);

// Booth Selection & Management
router.get('/booths', verifyToken, isExhibitor, getMyBooths);
router.post('/booths/:boothId/reserve', verifyToken, isExhibitor, reserveBooth);
router.post('/booths/:boothId/release', verifyToken, isExhibitor, releaseBooth);
router.put('/booths/:boothId/details', verifyToken, isExhibitor, updateBoothDetails);

// Neighboring Exhibitors
router.get('/neighbors', verifyToken, isExhibitor, getNeighboringExhibitors);

// Admin Application Review Endpoints
router.get('/admin/applications', verifyToken, isAdmin, getAllApplications);
router.put('/admin/applications/:id/status', verifyToken, isAdmin, updateApplicationStatus);

module.exports = router;
