// This function replaces the placeholder version in your original code.
const { GoogleGenerAItiveAI } = require("@google/generative-ai");
require('dotenv').config();

// Initialize the Generative AI model
const genAI = new GoogleGenerAItiveAI(process.env.GEMINI_API_KEY);

exports.generateInterviewQuestions = async (profile) => {
    // 1. Define the prompt creation function with the refined structure
    const createPrompt = (prof) => {
        return `Based on this candidate profile:
            Skills: ${prof.skills ? prof.skills.join(', ') : 'MERN STACK'}
            Experience: ${prof.experience || 'Undergraduate'}
            Education: ${prof.education || 'Bachelor of technology'}

            Generate exactly 6 progressive technical interview questions suitable for this candidate. The questions should be structured as follows:
            - 2 "Easy" questions that can be answered within 20 seconds.
            - 2 "Medium" questions that can be answered within 60 seconds.
            - 2 "Hard" questions that can be answered within 120 seconds.

            Return the output as a raw JSON array of objects. Each object must have three keys:
            1. "question": The text of the question.
            2. "difficulty": A string ("Easy", "Medium", or "Hard").
            3. "timeLimit": An integer representing the time limit in seconds (20, 60, or 120).

            Do not include any introductory text, backticks, or markdown formatting. Only the JSON array.`;
    };

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const prompt = createPrompt(profile);

        // 2. Call the Gemini API
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();

        // 3. Safely parse the JSON response
        const questionsArray = JSON.parse(responseText);

        if (!Array.isArray(questionsArray)) {
            throw new Error("AI response was not a valid array.");
        }
        
        // 4. Return the structured array of questions
        return questionsArray;

    } catch (error) {
        console.error("Error generating AI questions:", error);
        // Fallback to sample questions if the AI fails, ensuring the app doesn't crash
        return [
            { question: "Tell me about yourself.", difficulty: "Easy", timeLimit: 20 },
            { question: "What is a variable in JavaScript?", difficulty: "Easy", timeLimit: 20 },
            { question: "Explain the difference between SQL and NoSQL databases.", difficulty: "Medium", timeLimit: 60 },
            { question: "What is the event loop?", difficulty: "Medium", timeLimit: 60 },
            { question: "Describe a challenging project you worked on.", difficulty: "Hard", timeLimit: 120 },
            { question: "How would you design a simple API rate limiter?", difficulty: "Hard", timeLimit: 120 }
        ];
    }
};

exports.generateInterviewSummary = async (interviewResults) => {
    // 1. Define the prompt creation function for summary generation
    const createSummaryPrompt = (results) => {
        const questionsAndAnswers = results.map(item => {
            return `Question ${item.questionIndex + 1} (${item.question.difficulty}): ${item.question.question}
Answer: ${item.answer || "No answer provided"}
Time Taken: ${item.timeTaken ? `${item.timeTaken} seconds` : "N/A"}
Time Limit: ${item.question.timeLimit} seconds`;
        }).join('\n\n');

        return `Based on the following interview responses, generate a comprehensive summary:

${questionsAndAnswers}

Provide a detailed analysis including:
1. Overall performance assessment
2. Technical strengths demonstrated
3. Areas for improvement
4. Communication skills evaluation
5. Problem-solving approach

Return the summary in a clear, professional format suitable for interview feedback.`;
    };

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const prompt = createSummaryPrompt(interviewResults);

        // 2. Call the Gemini API
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const summary = response.text();
        
        return summary;
    } catch (error) {
        console.error("Error generating interview summary:", error);
        return "Unable to generate interview summary. Please review the individual responses manually.";
    }
};

exports.generateInterviewScore = async (interviewResults) => {
    // 1. Define the prompt creation function for score generation
    const createScorePrompt = (results) => {
        const questionsAndAnswers = results.map(item => {
            return `Question ${item.questionIndex + 1} (${item.question.difficulty}): ${item.question.question}
Answer: ${item.answer || "No answer provided"}
Time Taken: ${item.timeTaken ? `${item.timeTaken} seconds` : "N/A"}
Time Limit: ${item.question.timeLimit} seconds`;
        }).join('\n\n');

        return `Based on the following interview responses, generate a numerical score from 0-100:

${questionsAndAnswers}

Consider the following factors when scoring:
1. Technical accuracy of answers
2. Completeness of responses
3. Time management (answers within time limits)
4. Clarity and communication
5. Problem-solving approach

Return only a single value  [numerical score between 0 and 100]`;

};

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const prompt = createScorePrompt(interviewResults);

        // 2. Call the Gemini API
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();
        
        // 3. Parse the JSON response
        const scoreObject = JSON.parse(responseText);
        
        if (!scoreObject || typeof scoreObject.score !== 'number') {
            throw new Error("AI response did not contain a valid score.");
        }
        
        return scoreObject;
    } catch (error) {
        console.error("Error generating interview score:", error);
        // Return a default score if the AI fails
        return {
            score: 50,
            rationale: "Unable to generate an accurate score. This is a default value."
        };
    }
};