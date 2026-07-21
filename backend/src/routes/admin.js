const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const adminAuth = require('../middlewares/adminAuth');

// Public routes
router.post('/login', adminController.adminLogin);

// Protected routes (require admin authentication)
router.get('/dashboard/stats', adminAuth, adminController.getDashboardStats);
router.get('/interviews', adminAuth, adminController.getAllInterviewResults);
router.get('/interviews/:interviewId', adminAuth, adminController.getInterviewDetails);

module.exports = router;