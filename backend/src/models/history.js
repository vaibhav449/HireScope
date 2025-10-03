const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
    questionIndex: {
        type: Number,
        required: true
    },
    question: {
        text: {
            type: String,
            required: true
        },
        level: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            required: true
        },
        timeLimit: {
            type: Number,
            required: true // in seconds
        }
    },
    answer: {
        type: String,
        default: null // null if not answered or time expired
    },
    timeTaken: {
        type: Number, // in milliseconds
        default: null
    },
});

const profileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        default: null
    },
    skills: [{
        type: String,
        trim: true
    }],
  
});



const testResultSchema = new mongoose.Schema({
    profile: {
        type: profileSchema,
        required: true
    },
    answers: [answerSchema],
    summary: {
        type: String,
        required: true
    },
    totalScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    status: {
        type: String,
        enum: ['completed', 'interrupted', 'expired'],
        default: 'completed'
    },

}, {
    timestamps: true // This adds createdAt and updatedAt automatically
});

// Index for efficient sorting by score
testResultSchema.index({ totalScore: -1 });
const TestResult=mongoose.model("TestResult", testResultSchema);
module.exports = TestResult;