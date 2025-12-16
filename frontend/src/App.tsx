import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import OTP from "./pages/OTP";
import Pending from "./pages/Pending";

import Dashboard from "./pages/Dashboard"; // Worker Dashboard
import OwnerDashboard from "./pages/OwnerDashboard"; // Owner Dashboard

import Approvals from "./pages/Approvals";
import Tasks from "./pages/Tasks"; // Worker view of tasks
import CreateTask from "./pages/CreateTask"; // Owner create task page

import ProtectedRoute from "./components/ProtectedRoute";
import TasksOwner from "./pages/TasksOwner";
import ApproveTasks from "./pages/ApproveTasks";

export default function App() {
  return (
    <BrowserRouter>
      {/* 🔔 Toast Container – GLOBAL */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/otp" element={<OTP />} />
        <Route path="/pending" element={<Pending />} />

        {/* Worker Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="WORKER">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Worker Tasks */}
        <Route
          path="/my-tasks"
          element={
            <ProtectedRoute role="WORKER">
              <Tasks />
            </ProtectedRoute>
          }
        />
<Route
  path="/tasks"
  element={
    <ProtectedRoute role="OWNER">
      <TasksOwner />
    </ProtectedRoute>
  }
/>

        {/* Owner Dashboard */}
        <Route
          path="/owner-dashboard"
          element={
            <ProtectedRoute role="OWNER">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Owner: Pending User Approvals */}
        <Route
          path="/approvals"
          element={
            <ProtectedRoute role="OWNER">
              <Approvals />
            </ProtectedRoute>
          }
        />

        {/* Owner: View All Tasks */}
        <Route
          path="/tasks"
          element={
            <ProtectedRoute role="OWNER">
              <Tasks />   {/* This version shows ALL tasks */}
            </ProtectedRoute>
          }
        />

        {/* Owner: Create Task */}
        <Route
          path="/create-task"
          element={
            <ProtectedRoute>
              <CreateTask />
            </ProtectedRoute>
          }
        />
<Route
  path="/approve-tasks"
  element={
    <ProtectedRoute role="OWNER">
      <ApproveTasks />
    </ProtectedRoute>
  }
/>

      </Routes>
    </BrowserRouter>
  );
}
