import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/Login";
import InterviewPage from "../pages/InterviewPage";
import AdminLogin from "../pages/AdminLoginPage";
import AdminDashboard from "../pages/AdminDashBoard";
import AdminInterviews from "../pages/InterviewPage";
import InterviewDetails from "../pages/InterviewDetailsPage";

// Protected Route component for admin
const ProtectedAdminRoute = ({ children }) => {
    const token = localStorage.getItem('adminToken');
    return token ? children : <Navigate to="/admin/login" />;
};

export default function AppRoutes() {
  return (
    <Routes>
      {/* Main Layout Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<InterviewPage />} />
        <Route path="/interview" element={<InterviewPage />} />
      </Route>  
      
      {/* Auth Layout Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Admin Routes (No layout wrapper - standalone pages) */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        } 
      />
      <Route 
        path="/admin/interviews" 
        element={
          <ProtectedAdminRoute>
            <AdminInterviews />
          </ProtectedAdminRoute>
        } 
      />
      <Route 
        path="/admin/interviews/:interviewId" 
        element={
          <ProtectedAdminRoute>
            <InterviewDetails />
          </ProtectedAdminRoute>
        } 
      />
      
      {/* Admin redirect route */}
      <Route 
        path="/admin" 
        element={
          localStorage.getItem('adminToken') 
            ? <Navigate to="/admin/dashboard" /> 
            : <Navigate to="/admin/login" />
        } 
      />
    </Routes>
  );
}