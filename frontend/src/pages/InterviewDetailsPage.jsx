import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../services/admin';

const InterviewDetails = () => {
    const { interviewId } = useParams();
    const navigate = useNavigate();
    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchInterviewDetails();
    }, [interviewId]);

    const fetchInterviewDetails = async () => {
        try {
            const response = await adminService.getInterviewDetails(interviewId);
            if (response.success) {
                setInterview(response.data);
            } else {
                setError('Failed to fetch interview details');
            }
        } catch (err) {
            setError('Error loading interview details');
        } finally {
            setLoading(false);
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'easy': return 'bg-green-100 text-green-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'hard': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatTime = (seconds) => {
        if (!seconds) return 'No answer';
        const mins = Math.floor(seconds / 1000 / 60);
        const secs = Math.floor((seconds / 1000) % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading interview details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-600 text-xl mb-4">{error}</div>
                    <button
                        onClick={() => navigate('/admin/interviews')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Back to Interviews
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Interview Details
                            </h1>
                            <p className="text-gray-600">Detailed review of interview submission</p>
                        </div>
                        <button
                            onClick={() => navigate('/admin/interviews')}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                        >
                            Back to List
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {/* Candidate Profile */}
                <div className="bg-white shadow rounded-lg mb-6">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">Candidate Profile</h2>
                    </div>
                    <div className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Name</dt>
                                <dd className="mt-1 text-sm text-gray-900">{interview.profile.name || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Email</dt>
                                <dd className="mt-1 text-sm text-gray-900">{interview.profile.email || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Phone</dt>
                                <dd className="mt-1 text-sm text-gray-900">{interview.profile.phone || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Skills</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {Array.isArray(interview.profile.skills) 
                                        ? interview.profile.skills.join(', ') 
                                        : interview.profile.skills || 'N/A'}
                                </dd>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Interview Summary */}
                <div className="bg-white shadow rounded-lg mb-6">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">Interview Summary</h2>
                    </div>
                    <div className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Total Score</dt>
                                <dd className="mt-1">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-lg font-medium ${
                                        interview.totalScore >= 80 ? 'bg-green-100 text-green-800' :
                                        interview.totalScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                        interview.totalScore >= 40 ? 'bg-orange-100 text-orange-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {interview.totalScore}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Status</dt>
                                <dd className="mt-1">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        interview.status === 'completed' 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {interview.status}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Completed At</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {new Date(interview.completedAt).toLocaleString()}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Questions Answered</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {interview.answers.filter(a => a.wasAnswered).length} / {interview.answers.length}
                                </dd>
                            </div>
                        </div>
                        
                        {interview.summary && (
                            <div className="mt-6">
                                <dt className="text-sm font-medium text-gray-500 mb-2">AI Summary</dt>
                                <dd className="text-sm text-gray-900 bg-gray-50 p-4 rounded-lg">
                                    {interview.summary}
                                </dd>
                            </div>
                        )}
                    </div>
                </div>

                {/* Questions and Answers */}
                <div className="bg-white shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">Questions and Answers</h2>
                    </div>
                    <div className="px-6 py-4">
                        <div className="space-y-6">
                            {interview.answers.map((answer, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium text-gray-900">
                                                Question {answer.questionNumber}
                                            </span>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(answer.difficulty)}`}>
                                                {answer.difficulty?.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                                            <span>Time Limit: {answer.timeLimit}s</span>
                                            <span>Time Taken: {formatTime(answer.timeTaken)}</span>
                                            <span className={`font-medium ${answer.wasAnswered ? 'text-green-600' : 'text-red-600'}`}>
                                                {answer.wasAnswered ? 'Answered' : 'No Answer'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="mb-3">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Question:</p>
                                        <p className="text-sm text-gray-900">{answer.question}</p>
                                    </div>
                                    
                                    <div>
                                        <p className="text-sm font-medium text-gray-700 mb-2">Answer:</p>
                                        <div className={`text-sm p-3 rounded ${answer.wasAnswered ? 'bg-gray-50 text-gray-900' : 'bg-red-50 text-red-700'}`}>
                                            {answer.candidateAnswer}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default InterviewDetails;