const Admin = require('../models/admin');
const TestResult = require('../models/history');
const jwt = require('jsonwebtoken');

// Admin login
exports.adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Find admin
        const admin = await Admin.findOne({ 
            $or: [{ username }, { email: username }],
            isActive: true 
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isValidPassword = await admin.comparePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                adminId: admin._id, 
                username: admin.username,
                role: admin.role 
            },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                admin: {
                    id: admin._id,
                    username: admin.username,
                    email: admin.email,
                    role: admin.role
                }
            }
        });

    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get all interview results sorted by score
exports.getAllInterviewResults = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            sortBy = 'totalScore', 
            sortOrder = 'desc',
            minScore,
            maxScore,
            status
        } = req.query;

        // Build filter object
        const filter = {};
        if (minScore !== undefined) filter.totalScore = { $gte: Number(minScore) };
        if (maxScore !== undefined) filter.totalScore = { ...filter.totalScore, $lte: Number(maxScore) };
        if (status) filter.status = status;

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Get results with pagination
        const results = await TestResult.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(Number(limit))
            .lean();

        // Get total count for pagination
        const totalResults = await TestResult.countDocuments(filter);
        const totalPages = Math.ceil(totalResults / limit);

        // Transform data for better presentation
        const transformedResults = results.map(result => ({
            id: result._id,
            candidateName: result.profile.name || 'N/A',
            email: result.profile.email || 'N/A',
            phone: result.profile.phone || 'N/A',
            skills: Array.isArray(result.profile.skills) 
                ? result.profile.skills.join(', ') 
                : result.profile.skills || 'N/A',
            totalScore: result.totalScore,
            status: result.status,
            totalQuestions: result.answers.length,
            answeredQuestions: result.answers.filter(ans => ans.answer && ans.answer.trim() !== '').length,
            averageTimePerQuestion: result.answers.length > 0 
                ? Math.round(result.answers.reduce((acc, ans) => acc + (ans.timeTaken || 0), 0) / result.answers.length)
                : 0,
            completedAt: result.updatedAt,
            summary: result.summary
        }));

        res.status(200).json({
            success: true,
            message: 'Interview results retrieved successfully',
            data: {
                results: transformedResults,
                pagination: {
                    currentPage: Number(page),
                    totalPages,
                    totalResults,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        });

    } catch (error) {
        console.error('Error fetching interview results:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch interview results'
        });
    }
};

// Get detailed view of a specific interview
exports.getInterviewDetails = async (req, res) => {
    try {
        const { interviewId } = req.params;

        const result = await TestResult.findById(interviewId).lean();

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Interview result not found'
            });
        }

        // Transform the detailed data
        const detailedResult = {
            id: result._id,
            profile: result.profile,
            totalScore: result.totalScore,
            status: result.status,
            summary: result.summary,
            completedAt: result.updatedAt,
            answers: result.answers.map((answer, index) => ({
                questionNumber: index + 1,
                question: answer.question.text,
                difficulty: answer.question.level,
                timeLimit: answer.question.timeLimit,
                candidateAnswer: answer.answer || 'No answer provided',
                timeTaken: answer.timeTaken || 0,
                wasAnswered: !!(answer.answer && answer.answer.trim() !== '')
            }))
        };

        res.status(200).json({
            success: true,
            message: 'Interview details retrieved successfully',
            data: detailedResult
        });

    } catch (error) {
        console.error('Error fetching interview details:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch interview details'
        });
    }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        const totalInterviews = await TestResult.countDocuments();
        const completedInterviews = await TestResult.countDocuments({ status: 'completed' });
        
        const scoreStats = await TestResult.aggregate([
            {
                $group: {
                    _id: null,
                    averageScore: { $avg: '$totalScore' },
                    highestScore: { $max: '$totalScore' },
                    lowestScore: { $min: '$totalScore' }
                }
            }
        ]);

        const recentInterviews = await TestResult.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('profile.name profile.email totalScore status createdAt')
            .lean();

        res.status(200).json({
            success: true,
            data: {
                totalInterviews,
                completedInterviews,
                averageScore: scoreStats[0]?.averageScore || 0,
                highestScore: scoreStats[0]?.highestScore || 0,
                lowestScore: scoreStats[0]?.lowestScore || 0,
                recentInterviews: recentInterviews.map(interview => ({
                    id: interview._id,
                    name: interview.profile.name || 'N/A',
                    email: interview.profile.email || 'N/A',
                    score: interview.totalScore,
                    status: interview.status,
                    date: interview.createdAt
                }))
            }
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics'
        });
    }
};