const express = require('express');
const router = express.Router();
const testController = require('../controllers/test');

// ✅ Fix 1: Use upload middleware correctly
router.post('/upload-resume', testController.upload.single('resume'), testController.uploadResume);

// ✅ Fix 2: Make sure all controller methods are correctly referenced
router.post('/complete-profile', testController.completeProfile);
router.post('/start-interview', testController.startInterview);
router.post('/submit-answer', testController.submitAnswer);
router.get('/current-question/:sessionId', testController.getCurrentQuestion);
router.post('/end-interview', testController.endInterview);

module.exports = router;