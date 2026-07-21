const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");
const TestResult = require("../models/history")
const { generateInterviewQuestions, generateInterviewSummary, generateInterviewScore } = require("../utils/aiApiCall") // ✅ Added generateInterviewScore
// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

exports.upload = multer({ storage: storage });

// In-memory store for interview sessions (use Redis in production)
const interviewSessions = new Map();

// Extract text from different file types
const extractTextFromFile = async (filePath, mimetype) => {
    try {
        let text = '';

        if (mimetype === 'application/pdf') {
            const dataBuffer = await fs.promises.readFile(filePath); // FIXED
            const data = await pdf(dataBuffer);
            text = data.text;
        } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth.extractRawText({ path: filePath });
            text = result.value;
        } else {
            throw new Error('Unsupported file type: ' + mimetype);
        }

        return text;
    } catch (error) {
        throw new Error('Failed to extract text from file');
    }
};

// Parse resume data using regex patterns
const parseResumeData = (text) => {
    const extractedData = {
        name: null,
        email: null,
        phone: null,
        skills: [],
        summary: null,
    };

    // Extract email
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    if (emailMatch) extractedData.email = emailMatch[0];

    // Extract phone
    const phoneMatch = text.match(/(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    if (phoneMatch) extractedData.phone = phoneMatch[0];

    // Extract name (usually first line or near contact info)
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length > 0) {
        extractedData.name = lines[0].trim();
    }

    // Extract skills
    const skillsSection = text.match(/(?:Skills|skills|technologies|technical skills|TECHNICAL STRENGTH )[\s\S]*?(?=\n\n|\n[A-Z]|$)/i);
    if (skillsSection) {
        const skillsText = skillsSection[0];
        const skills = skillsText.match(/\b(?:JavaScript|Python|Java|React|Node\.js|HTML|CSS|SQL|MongoDB|Express|Angular|Vue|Docker|AWS|Git)\b/gi);
        if (skills) extractedData.skills = [...new Set(skills)];
    }

    console.log("extracted data", extractedData);
    return extractedData;
};

exports.uploadResume = async (req, res) => {
    console.log("this function was called");
    try {
        console.log("backend called for upload");
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const allowedMimeTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!allowedMimeTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid file format. Please upload PDF, DOC, or DOCX'
            });
        }

        const extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);
        console.log("extracted text: ", extractedText);
        const parsedData = parseResumeData(extractedText);
        console.log("parsed data: ", parsedData);
        fs.unlinkSync(req.file.path);

        return res.status(200).json({
            success: true,
            message: 'Resume parsed successfully',
            data: {
                extractedData: parsedData,
                missingFields: {
                    name: !parsedData.name,
                    email: !parsedData.email,
                    phone: !parsedData.phone,
                    skills: parsedData.skills.length === 0
                }
            }
        });

    } catch (error) {
        console.error('Error parsing resume:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to parse resume'
        });
    }
};

exports.completeProfile = async (req, res) => {
    try {
        const { extractedData, additionalData } = req.body;

        const completeProfile = {
            ...extractedData,
            ...additionalData
        };
        console.log("complete profile from the frontend", completeProfile);
        return res.status(200).json({
            success: true,
            message: 'Profile completed successfully',
            data: completeProfile
        });

    } catch (error) {
        console.error('Error completing profile:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to complete profile'
        });
    }
};

// Start interview session
exports.startInterview = async (req, res) => {
    try {
        const { profile } = req.body;
        const sessionId = Date.now().toString(); // Generate unique session ID

        // Generate all questions at the start
        const allQuestions = await generateInterviewQuestions(profile);
        // question is an array of objects contating level and question

        // Create interview session
        const session = {
            sessionId,
            profile,
            questions: allQuestions,
            currentQuestionIndex: 0,
            answers: [],
            startTime: new Date(),
            status: 'active',
        };

        // Store session
        interviewSessions.set(sessionId, session);
        
        // Return first question
        const firstQuestion = allQuestions[0];

        return res.status(200).json({
            success: true,
            message: 'Interview started successfully',
            data: {
                sessionId,
                question: firstQuestion,
                questionNumber: 1,
                totalQuestions: allQuestions.length,
                timeLimit: firstQuestion.timeLimit,
                questionStartTime: new Date(),
                status: session.status
            }
        });

    } catch (error) {
        console.error('Error starting interview:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to start interview'
        });
    }
};

// Submit answer and get next question
exports.submitAnswer = async (req, res) => {
    try {
        console.log("submit answer ka backend is called", req.body);
        const { sessionId, answer, questionStartTime, timeLimit } = req.body;

        const session = interviewSessions.get(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Interview session not found'
            });
        }

        if (session.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Interview session is not active'
            });
        }

        const TimeForthisQuestion = Math.floor((Date.now() - questionStartTime) / 1000);
        const currentQuestion = session.questions[session.currentQuestionIndex];
        // Save the answer only if it is submitted in time else save NULL
        if (TimeForthisQuestion < timeLimit) {

            session.answers.push({
                questionIndex: session.currentQuestionIndex,
                question: currentQuestion,
                answer: answer,
                timeTaken: TimeForthisQuestion
            });
            console.log("session mai answer push kiya gaya", session.answers);
        }
        else {
            session.answers.push({
                questionIndex: session.currentQuestionIndex,
                question: currentQuestion,
                answer: null,
                timeTaken: null
            });
        }

        // Move to next question
        session.currentQuestionIndex++;


        // Check if interview is complete
        if (session.currentQuestionIndex >= session.questions.length) {
            console.log("finally last wala question aa gya backend parr");
            session.status = 'completed';
            session.endTime = new Date();
            // save details to history database so that the interviewer can see
            const answerInfo = session.answers;
            const summary = await generateInterviewSummary(answerInfo);
            const profileDetails = session.profile;
            const scoreResult = await generateInterviewScore(answerInfo);
            const totalScore = scoreResult.score; // Get just the number
            const status = 'completed';
            console.log("actual answerinfo looks like", answerInfo);
            const transformedAnswers = answerInfo.map(answer => ({
                questionIndex: answer.questionIndex,
                question: {
                    text: answer.question.question,  // Adjust based on actual structure
                    level: answer.question.difficulty,      // Adjust based on actual structure
                    timeLimit: answer.question.timeLimit
                },
                answer: answer.answer,
                timeTaken: answer.timeTaken
            }));

            // save this in test result collection
            try {
                await TestResult.create({
                    profile: profileDetails,
                    answers: transformedAnswers,
                    summary: summary,
                    totalScore: totalScore,
                    status: status
                });
            } catch (error) {
                console.error("Error saving test result:", error);
            }

            return res.status(200).json({
                success: true,
                message: 'Interview completed successfully',
                data: {
                    sessionId,
                    status: 'completed',
                    totalQuestions: session.questions.length,
                    answersSubmitted: session.answers.length,
                }
            });
        }



        // Return next question
        const nextQuestion = session.questions[session.currentQuestionIndex];
        return res.status(200).json({
            success: true,
            message: 'Answer submitted successfully',
            data: {
            sessionId,
            question: nextQuestion,
            questionNumber: session.currentQuestionIndex + 1,
            totalQuestions: session.questions.length,
            timeLimit: nextQuestion.timeLimit,
            questionStartTime: Math.floor(Date.now() / 1000),
            status: session.status
            }
        });

    } catch (error) {
        console.error('Error submitting answer:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to submit answer'
        });
    }
};

// Get current question (for resume/reconnect)
exports.getCurrentQuestion = async (req, res) => {
    try {
        const { sessionId } = req.params;

        const session = interviewSessions.get(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Interview session not found'
            });
        }

        if (session.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Interview session is not active',
                data: { status: session.status }
            });
        }

        const currentQuestion = session.questions[session.currentQuestionIndex];

        return res.status(200).json({
            success: true,
            data: {
                sessionId,
                question: currentQuestion,
                questionNumber: session.currentQuestionIndex + 1,
                totalQuestions: session.questions.length,
                timeLimit: 20,
                status: session.status
            }
        });

    } catch (error) {
        console.error('Error getting current question:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get current question'
        });
    }
};

// End interview session
exports.endInterview = async (req, res) => {
    try {
        const { sessionId } = req.body;

        const session = interviewSessions.get(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Interview session not found'
            });
        }

        session.status = 'ended';
        session.endTime = new Date();

        return res.status(200).json({
            success: true,
            message: 'Interview ended successfully',
            data: {
                sessionId,
                status: 'ended',
                summary: generateInterviewSummary(session)
            }
        });

    } catch (error) {
        console.error('Error ending interview:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to end interview'
        });
    }
};


// module.exports = { upload };