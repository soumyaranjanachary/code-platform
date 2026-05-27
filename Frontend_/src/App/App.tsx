import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import Layout from "../components/Layout";
import AdminAddProblem from "../pages/AdminAddProblem";
import AdminContest from "../pages/AdminContest";
import AdminDashboard from "../pages/AdminDashboard";
import AdminEditProblem from "../pages/AdminEditProblem";
import AdminTags from "../pages/AdminTags";
import ContestDetail from "../pages/ContestDetail";
import ContestList from "../pages/ContestList";
import Login from "../pages/Login";
import Practice from "../pages/Practice";
import ProblemDetail from "../pages/ProblemDetail";
import Problems from "../pages/Problems";
import Profile from "../pages/Profile";
import { isAdminUser, isAuthenticated } from "../session";

function ProtectedRoute({ children }: { children: ReactElement }) {
  return isAuthenticated() ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }: { children: ReactElement }) {
  const isAdmin = isAdminUser();
  return isAdmin ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/contests" element={<ContestList />} />
        <Route path="/contests/:id" element={<ContestDetail />} />
        <Route path="/problems" element={<Problems />} />
        <Route path="/problems/:id" element={<ProblemDetail />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/add"
          element={
            <AdminRoute>
              <AdminAddProblem />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/contests"
          element={
            <AdminRoute>
              <AdminContest />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/tags"
          element={
            <AdminRoute>
              <AdminTags />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/edit/:id"
          element={
            <AdminRoute>
              <AdminEditProblem />
            </AdminRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
