import React from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import RegisterPage from "../pages/RegisterPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<div>Welcome! Add your HomePage here.</div>} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<RegisterPage />} />
      </Route>
    </Routes>
  );
}