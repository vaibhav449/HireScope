const express = require("express");
const { uploadResume, completeProfile, generateQuestions, upload } = require("../controllers/test");
const router = express.Router();

// Upload and parse resume
router.post("/upload-resume", upload.single('resume'), uploadResume);

// Complete profile with missing data
router.post("/complete-profile", completeProfile);

// Generate interview questions
router.post("/generate-questions", generateQuestions);

module.exports = router;